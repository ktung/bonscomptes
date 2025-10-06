import { error, fail, redirect } from "@sveltejs/kit";
import { create } from "$lib/server/db/expense";
import { findManyIncludeAll } from "$lib/server/db/group";
import { computeExpenseSplits } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { parseSplitMode } from "$lib/utils/splitMode.util";
import { SplitMode } from "../../../../../generated/prisma/enums";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const group = await findManyIncludeAll(groupId);
  if (!group) {
    throw error(404, { message: `Group ${groupId} not found` });
  }
  return {
    group: {
      id: group.id,
      name: group.name,
      participants: group.participants
    }
  };
};

export const actions: Actions = {
  default: async ({ request, params }) => {
    const formData = await request.formData();
    logger.info(formData);

    const expenseDateParam = formData.get("expenseDate") as string;
    const [year, month, day] = expenseDateParam.split("-").map(Number);
    const expenseDate = new Date(year, month - 1, day);
    const expenseAmount = Number(formData.get("amount") as string) * 100; // fixed 2 decimals
    const isReimbursement = parseBoolean(formData.get("isReimbursement") as string);
    const splitMode = parseSplitMode(formData.get("splitMode") as string);
    const paidBy = formData.get("paidBy") as string;
    const splitParticipantsIds = formData.getAll("split-participant-ids") as string[];
    const splitParticipantShare = (formData.getAll("splitParticipantShare") as string[])
      .filter((s) => s.length > 0)
      .map((s) => Number(s));

    const paidByIndex = splitParticipantsIds.indexOf(paidBy);
    if (paidByIndex === -1) {
      logger.error("Creditor should be in the split list");
      return fail(422, "Creditor should be in the split list");
    } else if (splitParticipantShare[paidByIndex] <= 0) {
      logger.error("Creditor amount should be positive");
      return fail(422, "Creditor amount should be positive");
    }
    if (isReimbursement && splitMode !== SplitMode.BY_AMOUNT) {
      throw Error("reimbursmenet should be by amount");
    }

    let expenseSplits;
    try {
      expenseSplits = computeExpenseSplits(
        expenseAmount,
        splitMode,
        paidBy,
        isReimbursement,
        splitParticipantsIds,
        splitParticipantShare
      );
    } catch (error) {
      return fail(422, error);
    }

    const expenseData = {
      id: randomId(),
      group: {
        connect: {
          id: params.groupId
        }
      },
      name: formData.get("name") as string,
      amount: expenseAmount,
      expenseDate: expenseDate,
      isReimbursement: isReimbursement,
      paidBy: {
        connect: {
          id: paidBy
        }
      },
      splitMode: splitMode,
      expenseSplits: {
        createMany: {
          data: expenseSplits.splits
        }
      }
    };

    const createExpenseResult = await create(expenseData);
    throw redirect(303, `/groups/${createExpenseResult.groupId}`);
  }
} satisfies Actions;

const parseBoolean = (value: string) => {
  return value === "true";
};
