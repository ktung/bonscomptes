import { withAccelerate } from "@prisma/extension-accelerate";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import "dotenv/config";

const prisma = new PrismaClient().$extends(withAccelerate());

const deletionDate = new Date();
deletionDate.setFullYear(deletionDate.getFullYear() + 1);

const groupData: Prisma.GroupCreateInput[] = [
  {
    id: "aFuObLrGhCh2w4zkJT7EK",
    name: "Group name",
    description: "Group description",
    participants: {
      create: [
        {
          id: "aFuObLrGhCh2w4zkJT7EK",
          name: "Person 1",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "bFuObLrGhCh2w4zkJT7EK",
          name: "Person 2",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "cFuObLrGhCh2w4zkJT7EK",
          name: "Person 3",
          expensesPaidBy: {},
          expenseSplits: {}
        }
      ]
    },
    expenses: {
      create: [
        {
          id: "aFuObLrGhCh2w4zkJT7EK",
          name: "Expense 1",
          amount: 20000,
          paidById: "aFuObLrGhCh2w4zkJT7EK",
          splitMode: "EVENLY"
        }
      ]
    },
    deletionDate: deletionDate
  }
];

const expenseSplitsData: Prisma.ExpenseSplitCreateInput[] = [
  {
    expense: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: 13332
  },
  {
    expense: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "bFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -6666
  },
  {
    expense: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "cFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -6666
  }
];

export async function main() {
  for (const group of groupData) {
    await prisma.group.create({ data: group });
  }
  for (const expenseSplit of expenseSplitsData) {
    await prisma.expenseSplit.create({ data: expenseSplit });
  }
}

main();
