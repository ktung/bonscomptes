import { error, fail, redirect } from "@sveltejs/kit";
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
    const expenseAmount = Number(formData.get("amount") as string) * 100; // fixed 2 decimals
    const splitMode = SplitMode.EVENLY;
    const paidBy = formData.get("paidBy") as string;
    const splitParticipantsIds = formData.getAll("split-participant-ids") as string[];

    const expenseSplits = computeExpenseSplits(
      expenseAmount,
      splitMode,
      paidBy,
      splitParticipantsIds
    );

    const createExpenseQuery = prisma.expense.create({
      data: {
        id: randomId(),
        group: {
          connect: {
            id: params.groupId
          }
        },
        name: formData.get("name") as string,
        amount: expenseAmount,
        expenseDate: expenseDate,
        paidBy: {
          connect: {
            id: formData.get("paidBy") as string
          }
        },
        splitMode: splitMode,
        expenseSplits: {
          createMany: {
            data: expenseSplits.splits
          }
        }
      }
    });
    logger.info(expenseSplits);
    if (expenseSplits.creditorCorrection > 0) {
      const [splitsResult, participantPaidBy] = await prisma.$transaction([
        createExpenseQuery,
        prisma.participant.update({
          data: {
            centsCorrection: {
              increment: expenseSplits.creditorCorrection
            }
          },
          where: {
            id: formData.get("paidBy") as string
          }
        })
      ]);
      const participants = await prisma.participant.findMany({
        where: { groupId: splitsResult.groupId }
      });
      if (participantPaidBy.centsCorrection >= participants.length) {
        const currentCentsCorrection = participantPaidBy.centsCorrection;
        const centsCorrectionToSubstract =
          currentCentsCorrection - (currentCentsCorrection % participants.length);

        const correctionSplits = computeExpenseSplits(
          currentCentsCorrection,
          "EVENLY",
          participantPaidBy.id,
          participants.map((p) => p.id)
        );
        await prisma.$transaction([
          prisma.expense.create({
            data: {
              id: randomId(),
              group: {
                connect: {
                  id: splitsResult.groupId
                }
              },
              paidBy: {
                connect: {
                  id: participantPaidBy.id
                }
              },
              name: "Correction",
              splitMode: "EVENLY",
              amount: currentCentsCorrection,
              expenseSplits: {
                createMany: {
                  data: correctionSplits.splits
                }
              }
            }
          }),
          prisma.participant.update({
            data: {
              centsCorrection: {
                decrement: centsCorrectionToSubstract
              }
            },
            where: {
              id: formData.get("paidBy") as string
            }
          })
        ]);
        logger.info("add cent correction expense");
      }

      throw redirect(303, `/groups/${splitsResult.groupId}`);
    }

    const result = await createExpenseQuery;
    throw redirect(303, `/groups/${result.groupId}`);
  }
} satisfies Actions;

const computeExpenseSplits = (
  amount: number,
  splitMode: SplitMode,
  paidBy: string,
  splitParticipantsIds: string[]
) => {
  if (splitMode !== SplitMode.EVENLY) {
    throw fail(422, "SplitMode not supported");
  }

  const evenlySharedAmount = Math.floor(amount / splitParticipantsIds.length);
  const centsCorrection = amount - Math.abs(evenlySharedAmount) * splitParticipantsIds.length;
  let creditorCorrection = 0;
  let debtorCorrection = 0;
  if (centsCorrection % (splitParticipantsIds.length - 1) === 0) {
    debtorCorrection = centsCorrection / (splitParticipantsIds.length - 1);
  } else {
    creditorCorrection = centsCorrection;
  }
  const result = splitParticipantsIds.map((id) => ({
    participantId: id,
    participantShare: 1,
    participantAmount:
      id === paidBy
        ? amount - evenlySharedAmount - creditorCorrection
        : -1 * (evenlySharedAmount + debtorCorrection)
  }));

  return { splits: result, creditorCorrection };
};
