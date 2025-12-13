import { error, redirect } from "@sveltejs/kit";
import { command, form, getRequestEvent } from "$app/server";
import { deleteById, expenseRepository } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
import { computeExpenseSplits, computeExpenseSplitsTmp } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { parseSplitMode } from "$lib/utils/splitMode.util";
import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

// TODO switch to form remote ?
const createExpenseSchema = v.object({
  name: v.string(),
  amount: v.pipe(
    v.number(),
    v.transform((input) => input * 100),
    v.minValue(1),
    v.maxValue(99999999)
  ),
  paidBy: v.string(),
  isReimbursement: v.boolean(),
  splitMode: v.enum(SplitMode),
  expenseDate: v.pipe(
    v.string(),
    v.transform((input) => {
      const [year, month, day] = input.split("-").map(Number);
      return new Date(year, month - 1, day);
    })
  ),
  participants: v.pipe(
    v.array(
      v.object({
        id: v.string(),
        checked: v.boolean(),
        share: v.pipe(v.number(), v.minValue(0.01), v.maxValue(999999.99))
      })
    ),
    v.minLength(2)
  )
});
export const createExpense = command(createExpenseSchema, async (formData) => {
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
    v.transform((n) => Math.round(n * 100)), // round ?
    v.number()
  ), // fixed 2 decimals
  expenseDate: v.pipe(
    v.string(),
    v.transform((s) => new Date(s))
  ),
  isReimbursement: v.optional(v.boolean(), false),
  paidBy: v.pipe(v.string()),
  splitMode: v.pipe(v.string()),
  splitParticipantIds: v.pipe(
    v.array(v.string()),
    v.filterItems((s) => s !== "")
  ),
  splitParticipantShare: v.pipe(
    v.array(v.optional(v.number())),
    v.filterItems((n) => n !== undefined)
  )
});
export const updateExpense = form(
  updateExpenseSchema,
  async (
    {
      name,
      amount,
      expenseDate,
      isReimbursement,
      paidBy,
      splitMode,
      splitParticipantIds,
      splitParticipantShare
    },
    invalid
  ) => {
    console.log(
      name,
      amount,
      expenseDate,
      isReimbursement,
      paidBy,
      splitMode,
      splitParticipantIds,
      splitParticipantShare
    );
    const splitMod = parseSplitMode(splitMode);
    if (isReimbursement && splitMod !== SplitMode.BY_AMOUNT) {
      invalid("reimbursement should be by amount");
    }
    const { params } = getRequestEvent();

    const splits = computeExpenseSplits(
      amount,
      splitMod,
      paidBy,
      isReimbursement,
      splitParticipantIds,
      splitParticipantShare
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
