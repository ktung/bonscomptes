import { command } from "$app/server";
import { deleteById } from "$lib/server/db/expense";
import { logger } from "$lib/utils/logger";
import * as v from "valibot";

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
