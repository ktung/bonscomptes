import { error } from "@sveltejs/kit";
import { findUnique } from "$lib/server/db/expense";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const expense = await findUnique(params.groupId, params.expenseId);
  if (!expense) {
    throw error(404, {
      message: `Expense ${params.expenseId} of group ${params.groupId} not found`
    });
  }

  return {
    groupId: expense.groupId,
    expenseId: expense.id
  };
};
