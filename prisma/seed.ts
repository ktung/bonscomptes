import { withAccelerate } from "@prisma/extension-accelerate";
import { Prisma, PrismaClient, SplitMode } from "../src/generated/prisma/client";
import "dotenv/config";
import { env } from "prisma/config";

const prisma = new PrismaClient({
  accelerateUrl: env("DATABASE_URL")
}).$extends(withAccelerate());
const deletionDate = new Date();
deletionDate.setFullYear(deletionDate.getFullYear() + 1);

const groupData: Prisma.GroupCreateInput[] = [
  {
    id: "aaaaaaaaaaaaaaaaaaaaa",
    name: "Weekend trip (demo)",
    description: "Weekend trip 22/08 (demo)",
    participants: {
      create: [
        {
          id: "aFuObLrGhCh2w4zkJT7EK",
          name: "Michel",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "bFuObLrGhCh2w4zkJT7EK",
          name: "Alex",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "cFuObLrGhCh2w4zkJT7EK",
          name: "Léa",
          expensesPaidBy: {},
          expenseSplits: {}
        },
        {
          id: "dFuObLrGhCh2w4zkJT7EK",
          name: "Dude",
          expensesPaidBy: {},
          expenseSplits: {}
        }
      ]
    },
    expenses: {
      create: [
        {
          id: "abuObLrGhCh2w4zkJT7EK",
          name: "Hotel",
          amount: 8500,
          paidById: "aFuObLrGhCh2w4zkJT7EK",
          splitMode: SplitMode.EVENLY
        },
        {
          id: "bbuObLrGhCh2w4zkJT7EK",
          name: "Baguettes",
          amount: 1300,
          paidById: "bFuObLrGhCh2w4zkJT7EK",
          splitMode: SplitMode.EVENLY
        },
        {
          id: "cbuObLrGhCh2w4zkJT7EK",
          name: "Car",
          amount: 6400,
          paidById: "cFuObLrGhCh2w4zkJT7EK",
          splitMode: SplitMode.EVENLY
        }
      ]
    },
    deletionDate: deletionDate
  }
];

const expenseSplitsData: Prisma.ExpenseSplitCreateInput[] = [
  {
    expense: { connect: { id: "abuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: 6375
  },
  {
    expense: { connect: { id: "abuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "bFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -2125
  },
  {
    expense: { connect: { id: "abuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "cFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -2125
  },
  {
    expense: { connect: { id: "abuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "dFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -2125
  },
  {
    expense: { connect: { id: "bbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -325
  },
  {
    expense: { connect: { id: "bbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "bFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: 975
  },
  {
    expense: { connect: { id: "bbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "cFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -325
  },
  {
    expense: { connect: { id: "bbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "dFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -325
  },
  {
    expense: { connect: { id: "cbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "aFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -1600
  },
  {
    expense: { connect: { id: "cbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "bFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -1600
  },
  {
    expense: { connect: { id: "cbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "cFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: 4800
  },
  {
    expense: { connect: { id: "cbuObLrGhCh2w4zkJT7EK" } },
    participant: { connect: { id: "dFuObLrGhCh2w4zkJT7EK" } },
    participantShare: 1,
    participantAmount: -1600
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
