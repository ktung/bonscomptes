import { redirect } from "@sveltejs/kit";
import { command, form } from "$app/server";
import { deleteById } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
import { computeExpenseSplits } from "$lib/services/expense.service";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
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
  logger.info("Creating reimbursement with data:", data);

  const result = await prisma.expense.create({
    data: {
      id: randomId(),
      amount: -data.amount,
      name: "Reimbursement",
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
  groupId: v.pipe(v.string(), v.nonEmpty()),
  expenseId: v.pipe(v.string(), v.nonEmpty()),
  name: v.pipe(v.string(), v.nonEmpty()),
  amount: v.pipe(
    v.string(),
    v.transform((s) => Number(s) * 100),
    v.number()
  ), // fixed 2 decimals
  expenseDate: v.pipe(
    v.string(),
    v.transform((s) => new Date(s))
  ),
  paidBy: v.pipe(v.string()),
  splitMode: v.pipe(v.string()),
  splitParticipantIds: v.pipe(v.array(v.string()))
});
export const updateExpense = form(
  updateExpenseSchema,
  async ({
    groupId,
    expenseId,
    name,
    amount,
    expenseDate,
    paidBy,
    splitMode,
    splitParticipantIds
  }) => {
    console.log(
      groupId,
      expenseId,
      name,
      amount,
      expenseDate,
      paidBy,
      splitMode,
      splitParticipantIds
    );

    const splitMod = SplitMode.EVENLY;
    const splits = computeExpenseSplits(amount, splitMod, paidBy, splitParticipantIds);
    console.log(splits);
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
