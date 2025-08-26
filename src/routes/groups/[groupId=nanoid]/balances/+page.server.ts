import type { SuggestedReimbursementType } from "$lib/schemas";
import { findManyByGroupId } from "$lib/server/db/expense";
import { findMany } from "$lib/server/db/participant";
import { logger } from "$lib/utils/logger";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const [participants, expenses] = await Promise.all([
    findMany(groupId),
    findManyByGroupId(groupId)
  ]);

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

  const suggestedReimbursements = computeSuggestedReimbursements(participantsWithBalance);
  logger.info(suggestedReimbursements);
  return {
    groupId,
    participantsWithBalance: participantsWithBalance,
    suggestedReimbursements: suggestedReimbursements
  };
};

type ParticipantWithBalance = {
  id: string;
  name: string;
  balance: number;
  centsCorrection: number;
};

const computeSuggestedReimbursements = (participantsWithBalance: ParticipantWithBalance[]) => {
  // validate input
  const totalBalance = participantsWithBalance.reduce((acc, p) => acc + p.balance, 0);
  if (totalBalance !== 0) {
    logger.error("Total balance is not zero", totalBalance);
    throw new Error("Total balance is not zero");
  }

  const suggestedReimbursements: SuggestedReimbursementType[] = [];
  let participantsWithBalanceOrderByBalances = structuredClone(participantsWithBalance);
  for (let i = 0; i < participantsWithBalance.length; i++) {
    participantsWithBalanceOrderByBalances = participantsWithBalanceOrderByBalances.sort(
      (a, b) => a.balance - b.balance
    );
    const minDebtor = participantsWithBalanceOrderByBalances.findLast((p) => p.balance < 0);
    const maxCreditor =
      participantsWithBalanceOrderByBalances[participantsWithBalanceOrderByBalances.length - 1];
    if (!minDebtor || maxCreditor.balance <= 0) {
      break;
    }

    const reimbursementAmount =
      maxCreditor.balance > Math.abs(minDebtor.balance) ? minDebtor.balance : -maxCreditor.balance;
    suggestedReimbursements.push({
      from: {
        participantId: minDebtor.id,
        participantName: minDebtor.name
      },
      to: {
        participantId: maxCreditor.id,
        participantName: maxCreditor.name
      },
      amount: reimbursementAmount
    });
    logger.info("Reimbursement", { reimbursementAmount, from: minDebtor, to: maxCreditor });

    minDebtor.balance -= reimbursementAmount;
    maxCreditor.balance += reimbursementAmount;
  }

  return suggestedReimbursements;
};
