import { error } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const expense = await prisma.expense.findUnique({
    where: {
      id: params.expenseId,
      groupId: params.groupId
    },
    include: {
      expenseSplits: true,
      group: {
        select: {
          participants: true
        }
      }
    }
    // select: {
    //   id: true,
    //   groupId: true
    // }
  });
  if (!expense) {
    throw error(404, {
      message: `Expense ${params.expenseId} of group ${params.groupId} not found`
    });
  }

  return {
    groupId: expense.groupId,
    expenseId: expense.id,
    expense: expense
  };
};
