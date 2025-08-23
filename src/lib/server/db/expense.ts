import type { ExpenseCreateInput } from "../../../generated/prisma/models";
import prisma from "../prisma";

export const create = (expenseData: ExpenseCreateInput) => {
  return prisma.expense.create({ data: expenseData });
};

export const findUnique = (groupId: string, expenseId: string) => {
  return prisma.expense.findUnique({
    where: {
      id: expenseId,
      groupId: groupId
    },
    select: {
      id: true,
      groupId: true
    }
  });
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
