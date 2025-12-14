import type { SuggestedReimbursementType } from "$lib/schemas/suggestedReimbursement";
import { logger } from "$lib/utils/logger";

export type ParticipantWithBalance = {
  id: string;
  name: string;
  balance: number;
};

export function computeSuggestedReimbursements(
  participantsWithBalance: ParticipantWithBalance[]
): SuggestedReimbursementType[] {
  // validate input
  const totalBalance = participantsWithBalance.reduce((acc, p) => acc + p.balance, 0);
  if (totalBalance !== 0) {
    logger.error("Total balance is not zero", totalBalance, participantsWithBalance);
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

    const reimbursementAmount = Math.min(-minDebtor.balance, maxCreditor.balance);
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

    minDebtor.balance += reimbursementAmount;
    maxCreditor.balance -= reimbursementAmount;
  }

  return suggestedReimbursements;
}
