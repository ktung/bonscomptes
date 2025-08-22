import { error } from "@sveltejs/kit";
import prisma from "$lib/server/prisma";
import { logger } from "$lib/utils/logger";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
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
      expenseSplits: true
    }
  });

  const balancesByParticipantId: Map<string, number> = new Map();
  expenses
    .flatMap((expense) => expense.expenseSplits)
    .forEach((split) => {
      let balance = balancesByParticipantId.get(split.participantId) ?? 0;
      balance += split.participantAmount;
      balancesByParticipantId.set(split.participantId, balance);
    });
  const participantsWithBalance = participants.map((participant) => {
    return {
      ...participant,
      balance: balancesByParticipantId.get(participant.id) ?? 0
    };
  });

  logger.info("participantsWithBalance", participantsWithBalance);
  const suggestedReimbursements = computeSuggestedReimbursements(participantsWithBalance);
  logger.info(suggestedReimbursements);
  return {
    participantsWithBalance: participantsWithBalance,
    suggestedReimbursements: suggestedReimbursements
  };
};

const computeSuggestedReimbursements = (participantsWithBalance) => {
  // TODO TS
  let participantsWithBalanceOrderByBalances = structuredClone(participantsWithBalance).sort(
    (a, b) => a.balance - b.balance
  );
  logger.info("participantsWithBalanceOrderByBalances", participantsWithBalanceOrderByBalances);
  const suggestedReimbursements = [];
  participantsWithBalanceOrderByBalances.forEach((p) => {
    const mostCreditor =
      participantsWithBalanceOrderByBalances[participantsWithBalanceOrderByBalances.length - 1];
    if (p.id === mostCreditor.id && p.balance === mostCreditor.balance) {
      return;
    }

    const newBalance = mostCreditor.balance + p.balance;
    if (newBalance < 0) {
      logger.error("newBalance is negative", newBalance);
      throw error(500);
    } else if (newBalance === 0) {
      participantsWithBalanceOrderByBalances = participantsWithBalanceOrderByBalances.splice(
        participantsWithBalanceOrderByBalances.length - 1,
        1
      );
    } else {
      mostCreditor.balance = newBalance;
    }
    suggestedReimbursements.push({
      from: {
        participantId: p.id,
        participantName: p.name
      },
      to: {
        participantId: mostCreditor.id,
        participantName: mostCreditor.name
      },
      amount: p.balance
    });
  });

  return suggestedReimbursements;
};
