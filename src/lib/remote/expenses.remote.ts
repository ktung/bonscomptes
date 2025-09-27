import { command } from "$app/server";
import { deleteById } from "$lib/server/db/expense";
import prisma from "$lib/server/prisma";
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
