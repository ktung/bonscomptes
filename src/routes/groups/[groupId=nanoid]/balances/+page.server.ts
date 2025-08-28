import { findManyByGroupId } from "$lib/server/db/expense";
import { findMany } from "$lib/server/db/participant";
import { logger } from "$lib/utils/logger";
import { computeSuggestedReimbursements } from "$lib/utils/reimbursement.util";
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
