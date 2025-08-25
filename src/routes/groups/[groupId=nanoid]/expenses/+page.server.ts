import { error } from "@sveltejs/kit";
import { mockGroupData } from "$lib/mocks/mocks";
import { findUniqueIncludeParticipants } from "$lib/server/db/group";
import { format } from "$lib/utils/currency";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await findUniqueIncludeParticipants(groupId);
  if (!group) {
    throw error(404, { message: `Group ${groupId} not found` });
  }

  return {
    groupMock: mockGroupData,
    group: {
      id: group.id,
      name: group.name,
      participants: group.participants,
      expenses: group.expenses.map((expense) => ({
        id: expense.id,
        name: expense.name,
        amount: format(expense.amount),
        expenseDate: expense.expenseDate
      }))
    }
  };
};
