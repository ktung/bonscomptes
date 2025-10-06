import { redirect } from "@sveltejs/kit";
import { command, form } from "$app/server";
import { deleteById } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
import { computeExpenseSplits } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { parseSplitMode } from "$lib/utils/splitMode.util";
import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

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
  expenseId: v.pipe(v.string(), v.nonEmpty()),
  name: v.pipe(v.string(), v.nonEmpty()),
  amount: v.pipe(
    v.string(),
    v.transform((s) => Math.round(Number(s) * 100)), // round ?
    v.number()
  ), // fixed 2 decimals
  expenseDate: v.pipe(
    v.string(),
    v.transform((s) => new Date(s))
  ),
  isReimbursement: v.pipe(
    v.string(),
    v.transform((s) => s === "on")
  ),
  paidBy: v.pipe(v.string()),
  splitMode: v.pipe(v.string()),
  splitParticipantIds: v.pipe(v.array(v.string())),
  splitParticipantShare: v.pipe(
    v.array(v.string()),
    v.filterItems((s) => s !== ""),
    v.array(
      v.pipe(
        v.string(),
        v.transform((s) => Number(s)),
        v.number()
      )
    )
  )
});
export const updateExpense = form(
  updateExpenseSchema,
  async ({
    expenseId,
    name,
    amount,
    expenseDate,
    isReimbursement,
    paidBy,
    splitMode,
    splitParticipantIds,
    splitParticipantShare
  }) => {
    console.log(
      expenseId,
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
      throw Error("reimbursmenet should be by amount");
    }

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
          expenseId: expenseId
        }
      }),
      prisma.expense.update({
        where: {
          id: expenseId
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
