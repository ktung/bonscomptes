import { randomId } from "$lib/utils/randomid";
import type { ExpenseCreateInput } from "../../../generated/prisma/models";
import prisma from "../prisma";

class ExpenseRepository {
  create(groupId: string, formData, splits) {
    return prisma.expense.create({
      data: {
        id: randomId(),
        group: {
          connect: {
            id: groupId
          }
        },
        name: formData.name,
        amount: formData.amount,
        expenseDate: formData.expenseDate,
        isReimbursement: formData.isReimbursement,
        paidBy: {
          connect: {
            id: formData.paidBy
          }
        },
        splitMode: formData.splitMode,
        expenseSplits: {
          createMany: {
            data: splits
          }
        }
      }
    });
  }
}

export const expenseRepository = new ExpenseRepository();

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
