import { fail } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;

  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    },
    include: {
      participants: true,
      expenses: true
    }
  });
  if (!group) {
    throw fail(404, { message: `Group ${groupId} not found` });
  }

  return {
    group: {
      id: group.id,
      name: group.name,
      participants: group.participants,
      expenses: group.expenses.map((expense) => ({
        id: expense.id,
        name: expense.name,
        amount: (expense.amount / 100).toFixed(2)
      }))
    }
  };
};
