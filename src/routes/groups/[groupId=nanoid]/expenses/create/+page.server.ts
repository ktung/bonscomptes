import { error, fail, redirect } from "@sveltejs/kit";
import { create } from "$lib/server/db/expense";
import { findManyIncludeAll } from "$lib/server/db/group";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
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
    const splitMode = SplitMode.EVENLY;
    const paidBy = formData.get("paidBy") as string;
    const splitParticipantsIds = formData.getAll("split-participant-ids") as string[];
    if (splitParticipantsIds.indexOf(paidBy) === -1) {
      return fail(422, "Creditor should be in the split list");
    }

    const expenseSplits = computeExpenseSplits(
      expenseAmount,
      splitMode,
      paidBy,
      splitParticipantsIds
    );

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

const computeExpenseSplits = (
  amount: number,
  splitMode: SplitMode,
  paidBy: string,
  splitParticipantsIds: string[]
) => {
  if (splitMode !== SplitMode.EVENLY) {
    throw fail(422, "SplitMode not supported");
  }

  const participantsIds = shuffle(splitParticipantsIds);

  const evenlySharedAmount = Math.floor(amount / participantsIds.length);
  let centsCorrection = amount - Math.abs(evenlySharedAmount) * participantsIds.length;
  logger.info("centsCorrection", centsCorrection);
  const result = participantsIds.map((id) => {
    const split = {
      participantId: id,
      participantShare: 1,
      participantAmount:
        id === paidBy
          ? amount - evenlySharedAmount
          : -1 * (evenlySharedAmount + (centsCorrection > 0 ? 1 : 0))
    };
    centsCorrection--;
    return split;
  });
  logger.info("result", result);
  return { splits: result };
};

const shuffle = (list: string[]): string[] => {
  for (let i = list.length - 1; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
