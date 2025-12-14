import { error, invalid, redirect } from "@sveltejs/kit";
import { command, form, getRequestEvent } from "$app/server";
import { expenseCreateSchema } from "$lib/schemas/expenses";
import { deleteById, expenseRepository } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
import { computeExpenseSplitsTmp } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { parseSplitMode } from "$lib/utils/splitMode.util";
import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

// TODO switch to form remote ?
export const createExpense = command(expenseCreateSchema, async (formData) => {
  const { params } = getRequestEvent();
  const groupId = params.groupId;
  if (!groupId) {
    error(400, "GroupId undefined");
  }

  const paidByParticipant = formData.participants.find(
    (p) => p.id === formData.paidBy && p.checked
  );
  if (!paidByParticipant) {
    error(422, "PaidBy should be a participant");
  }
  if (formData.isReimbursement && formData.splitMode !== SplitMode.BY_AMOUNT) {
    error(422, "Reimbursement should be by amount");
  }

  const expenseSplits = computeExpenseSplitsTmp(
    formData.amount,
    formData.splitMode,
    formData.paidBy,
    formData.isReimbursement,
    formData.participants.filter((p) => p.checked)
  );

  const result = await expenseRepository.create(groupId, formData, expenseSplits.splits);
  return {
    success: true,
    groupId: result.groupId
  };
});

const deleteExpenseSchema = v.string();
export const deleteExpense = command(deleteExpenseSchema, async (expenseId) => {
  try {
    await deleteById(expenseId);
  } catch (e) {
    logger.error(e);
    return { success: false };
  }

  return { success: true };
});

const createReimbursementSchema = v.object({
  groupId: v.string(),
  participantIdFrom: v.string(),
  participantIdTo: v.string(),
  amount: v.pipe(v.number(), v.minValue(1))
});
export const createReimbursement = command(createReimbursementSchema, async (data) => {
  const result = await prisma.expense.create({
    data: {
      id: randomId(),
      amount: data.amount,
      name: "Reimbursement",
      isReimbursement: true,
      splitMode: SplitMode.BY_AMOUNT,
      groupId: data.groupId,
      paidById: data.participantIdFrom,
      expenseSplits: {
        createMany: {
          data: [
            {
              participantId: data.participantIdFrom,
              participantShare: data.amount,
              participantAmount: data.amount
            },
            {
              participantId: data.participantIdTo,
              participantShare: -data.amount,
              participantAmount: -data.amount
            }
          ]
        }
      }
    }
  });

  logger.info(result);
  return { success: true };
});

const updateExpenseSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty()),
  amount: v.pipe(
    v.number(),
    v.transform((input) => input * 100)
  ),
  expenseDate: v.pipe(
    v.string(),
    v.transform((s) => new Date(s))
  ),
  isReimbursement: v.optional(v.boolean(), false),
  paidBy: v.pipe(v.string()),
  splitMode: v.pipe(v.string()),
  participants: v.optional(
    v.array(
      v.object({
        id: v.string(),
        checked: v.optional(v.boolean(), false),
        share: v.optional(v.number(), 0)
      })
    ),
    []
  )
});
export const updateExpense = form(
  updateExpenseSchema,
  async (
    { name, amount, expenseDate, isReimbursement, paidBy, splitMode, participants },
    issue
  ) => {
    console.log(name, amount, expenseDate, isReimbursement, paidBy, splitMode, participants);
    const splitMod = parseSplitMode(splitMode);
    if (splitMod !== SplitMode.EVENLY) {
      if (participants.some((p) => p.checked && p.share <= 0)) {
        invalid(issue.participants("Participant share should be > 0"));
      }
    }
    if (isReimbursement && splitMod !== SplitMode.BY_AMOUNT) {
      invalid(issue.isReimbursement("reimbursement should be by amount"));
    }
    const { params } = getRequestEvent();

    const splits = computeExpenseSplitsTmp(
      amount,
      splitMod,
      paidBy,
      isReimbursement,
      participants.filter((p) => p.checked)
    );
    const [, result] = await prisma.$transaction([
      prisma.expenseSplit.deleteMany({
        where: {
          expenseId: params.expenseId
        }
      }),
      prisma.expense.update({
        where: {
          id: params.expenseId
        },
        data: {
          name: name,
          amount: amount,
          expenseDate: expenseDate,
          isReimbursement: isReimbursement,
          splitMode: splitMod,
          paidBy: {
            connect: {
              id: paidBy
            }
          },
          expenseSplits: {
            createMany: {
              data: splits.splits
            }
          }
        }
      })
    ]);

    redirect(303, `/groups/${result.groupId}`);
  }
);
