import { withAccelerate } from "@prisma/extension-accelerate";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import "dotenv/config";

const prisma = new PrismaClient().$extends(withAccelerate());

const deletionDate = new Date();
deletionDate.setFullYear(deletionDate.getFullYear() + 1);

const groupData: Prisma.GroupCreateInput[] = [
  {
    id: "1",
    name: "Group name",
    description: "Group description",
    participants: {
      create: [
        {
          id: "1",
          name: "Person 1",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "2",
          name: "Person 2",
          expensesPaidBy: {},
          expenseSplits: {}
        }
      ]
    },
    expenses: {
      create: [
        {
          id: "1",
          name: "Expense 1",
          amount: 200.0,
          paidById: "1",
          splitMode: "EVENLY"
        }
      ]
    },
    deletionDate: deletionDate
  }
];

const expenseSplitsData: Prisma.ExpenseSplitCreateInput[] = [
  {
    expense: { connect: { id: "1" } },
    participant: { connect: { id: "1" } },
    participantShare: 1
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
