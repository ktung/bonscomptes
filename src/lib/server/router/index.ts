import { type Router } from "@orpc/server";
import { createExpense, listExpenses } from "./expenses.procedure";

export const rpcRouter = {
  expenses: {
    list: listExpenses,
    create: createExpense
  }
} satisfies Router<any, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- type router
