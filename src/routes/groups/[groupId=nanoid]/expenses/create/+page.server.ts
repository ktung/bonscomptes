import { error, redirect } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import { randomId } from "$lib/utils/randomid";
import { SplitMode } from "../../../../../generated/prisma/enums";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const group = await prisma.group.findUnique({
    where: {
      id: groupId
    },
    include: {
      participants: true,
      expenses: true
    }
  });
  if (!group) {
    throw error(404, { message: `Group ${groupId} not found` });
  }
  return {
    group: {
      id: group.id,
      name: group.name,
      participants: group.participants
    }
  };
};

export const actions: Actions = {
  default: async ({ request, params }) => {
    const formData = await request.formData();
    logger.info(formData);

    const expenseDateParam = formData.get("expenseDate") as string;
    const [year, month, day] = expenseDateParam.split("-").map(Number);
    const expenseDate = new Date(year, month - 1, day);

    const splitParticipantsIds = formData.getAll("split-participant-ids") as string[];

    const result = await prisma.expense.create({
      data: {
        id: randomId(),
        group: {
          connect: {
            id: params.groupId
          }
        },
        name: formData.get("name") as string,
        amount: Number(formData.get("amount") as string),
        expenseDate: expenseDate,
        paidBy: {
          connect: {
            id: formData.get("paidBy") as string
          }
        },
        splitMode: SplitMode.EVENLY,
        expenseSplits: {
          createMany: {
            data: splitParticipantsIds.map((id) => ({
              participantId: id,
              participantShare: 1
            }))
          }
        }
      }
    });

    throw redirect(303, `/groups/${result.groupId}`);
  }
} satisfies Actions;
