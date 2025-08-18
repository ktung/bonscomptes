import { command } from "$app/server";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import * as v from "valibot";

const deleteExpenseSchema = v.string();
export const deleteExpense = command(deleteExpenseSchema, async (expenseId) => {
  try {
    await prisma.expense.delete({
      where: {
        id: expenseId
      }
    });
  } catch (e) {
    logger.error(e);
    return { success: false };
  }

  return { success: true };
});
