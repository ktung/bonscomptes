import { error } from "@sveltejs/kit";
import { findUniqueIncludeExpenses } from "$lib/server/db/group";
import { format } from "$lib/utils/currency";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await findUniqueIncludeExpenses(groupId);
  if (!group) {
    throw error(404, { message: `Group ${groupId} not found` });
  }

  return {
    group: {
      id: group.id,
      name: group.name,
      expenses: group.expenses.map((expense) => ({
        id: expense.id,
        name: expense.name,
        amount: format(expense.amount),
        expenseDate: expense.expenseDate
      }))
    }
  };
};
