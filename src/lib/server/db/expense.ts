import type { ExpenseCreateInput } from "../../../generated/prisma/models";
import prisma from "../prisma";

export const create = (expenseData: ExpenseCreateInput) => {
  return prisma.expense.create({ data: expenseData });
};

export const findManyByGroupId = (groupId: string) => {
  return prisma.expense.findMany({
    where: {
      groupId: groupId
    },
    include: {
      expenseSplits: true
    }
  });
};

export const deleteById = (id: string) => {
  return prisma.expense.delete({
    where: {
      id: id
    }
  });
};
