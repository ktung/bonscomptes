import { error } from "@sveltejs/kit";
import { findManyByGroupId } from "$lib/server/db/expense";
import { findUnique } from "$lib/server/db/group";
import { findMany } from "$lib/server/db/participant";
import { computeSuggestedReimbursements } from "$lib/utils/reimbursement.util";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const groupId = params.groupId;
  const [group, participants, expenses] = await Promise.all([
    findUnique(groupId),
    findMany(groupId),
    findManyByGroupId(groupId)
  ]);

  if (!group) {
    error(404);
  }

  const balancesByParticipantId: Map<string, number> = new Map();
  expenses
    .flatMap((expense) => expense.expenseSplits)
    .forEach((split) => {
      let balance = balancesByParticipantId.get(split.participantId) ?? 0;
      balance += split.participantAmount;
      balancesByParticipantId.set(split.participantId, balance);
    });
  const participantsWithBalance = participants
    .map((participant) => {
      return {
        ...participant,
        balance: balancesByParticipantId.get(participant.id) ?? 0
      };
    })
    .sort((a, b) => b.balance - a.balance);

  const suggestedReimbursements = computeSuggestedReimbursements(participantsWithBalance);
  return {
    group,
    participantsWithBalance: participantsWithBalance,
    suggestedReimbursements: suggestedReimbursements
  };
};
