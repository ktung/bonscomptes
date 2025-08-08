import { os } from "@orpc/server";
import { randomId } from "$lib/utils/randomid";
import { z } from "zod";
import prisma from "../prisma";

export const listExpenses = os.handler(() => {
  return {
    toto: "ataa"
  };
});

export const createExpense = os
  .input(
    z.object({
      name: z.string(),
      amount: z.number().refine((x) => x * 100 - Math.trunc(x * 100) < Number.EPSILON),
      expenseDate: z.date(),
      groupId: z.string().min(1),
      paidBy: z.string()
    })
  )
  .output(
    z.object({
      id: z.string(),
      name: z.string(),
      amount: z.number(),
      expenseDate: z.date(),
      paidById: z.string()
    })
  )
  .handler(async ({ input }) => {
    console.log(input);
    const response = await prisma.expense.create({
      data: {
        id: randomId(),
        name: input.name,
        amount: input.amount * 100,
        expenseDate: input.expenseDate,
        groupId: input.groupId,
        paidById: input.paidBy
      }
    });

    return {
      id: response.id,
      name: response.name,
      amount: response.amount,
      expenseDate: response.expenseDate,
      paidById: response.paidById
    };
  });
