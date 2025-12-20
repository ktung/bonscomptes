import type { RequestHandler } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import Papa from "papaparse";
import { SplitMode } from "../../../../../generated/prisma/enums";

export const GET: RequestHandler = async ({ params }) => {
  const groupId = params.groupId;
  const now = new Date();

  const participants = await prisma.participant.findMany({
    where: {
      groupId: groupId
    }
  });

  const expenses = await prisma.expense.findMany({
    where: {
      groupId: groupId
    },
    include: {
      expenseSplits: {
        select: {
          participantId: true,
          participantShare: true,
          participantAmount: true
        }
      }
    },
    orderBy: {
      expenseDate: "asc"
    }
  });

  const participantsMap = new Map(participants.map((p) => [p.id, p.name]));

  const data = expenses.map((ex) => {
    const expenseLine = {
      date: ex.expenseDate.toLocaleDateString(),
      name: ex.name,
      amount: ex.amount / 100,
      transactionType: ex.isReimbursement ? "Transfer" : "Expense",
      splitMode: ex.splitMode,
      paidBy: participantsMap.get(ex.paidById)
    };

    ex.expenseSplits.map((es) => {
      let share = es.participantShare;
      switch (ex.splitMode) {
        case SplitMode.EVENLY:
          share = null;
          break;
        case SplitMode.BY_AMOUNT:
          share = es.participantShare / 100;
          break;
      }
      expenseLine[`${participantsMap.get(es.participantId)} share`] = share;
      expenseLine[`${participantsMap.get(es.participantId)} amount`] = es.participantAmount / 100;
    });

    return expenseLine;
  });

  const csvString = Papa.unparse(data);

  return new Response(csvString, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename=export_${now.toLocaleDateString()}.csv`
    }
  });
};
