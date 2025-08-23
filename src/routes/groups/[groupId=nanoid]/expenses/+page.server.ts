import { error } from "@sveltejs/kit";
import { mockGroupData } from "$lib/mocks/mocks";
import { findUniqueIncludeParticipants } from "$lib/server/db/group";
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
        amount: (expense.amount / 100).toFixed(2),
        expenseDate: expense.expenseDate
      }))
    }
  };
};
