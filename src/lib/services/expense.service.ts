import { shuffle } from "$lib/utils/list.util";
import { logger } from "$lib/utils/logger";
import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const participantsSchema = v.pipe(
  v.array(
    v.object({
      id: v.string(),
      checked: v.boolean(),
      share: v.pipe(v.number(), v.minValue(0.01))
    })
  ),
  v.minLength(2)
);
export const computeExpenseSplitsTmp = (
  amount: number,
  splitMode: SplitMode,
  paidBy: string,
  isReimbursement: boolean,
  participants: v.InferInput<typeof participantsSchema>
) => {
  const splitParticipantsIds = participants.map((p) => p.id);
  const splitParticipantShare = participants.map((p) => p.share);
  return computeExpenseSplits(
    amount,
    splitMode,
    paidBy,
    isReimbursement,
    splitParticipantsIds,
    splitParticipantShare
  );
};

export const computeExpenseSplits = (
  amount: number,
  splitMode: SplitMode,
  paidBy: string,
  isReimbursement: boolean,
  splitParticipantsIds: string[],
  splitParticipantShare: number[]
) => {
  if (splitParticipantsIds.length < 2) {
    throw Error("Should contain at least 2 participants");
  }
  if (!splitParticipantsIds.includes(paidBy)) {
    throw Error("Payer should be a participant");
  }
  const participantsSplit = splitParticipantsIds.map((id, index) => ({
    participantId: id,
    share:
      splitMode === SplitMode.BY_AMOUNT
        ? splitParticipantShare[index] * 100
        : splitParticipantShare[index]
  }));

  switch (splitMode) {
    case SplitMode.EVENLY:
      return computeExpenseSplitsEvenly(amount, paidBy, splitParticipantsIds);
    case SplitMode.BY_AMOUNT:
      return computeExpenseSplitsByAmount(amount, paidBy, isReimbursement, participantsSplit);
    case SplitMode.BY_PERCENTAGE:
      return computeExpenseSplitsByPercentage(amount, paidBy, participantsSplit);
    case SplitMode.BY_SHARES:
      return computeExpenseSplitsByShares(amount, paidBy, participantsSplit);
    default:
      throw Error("SplitMode " + splitMode + " not supported");
  }
};

const computeExpenseSplitsEvenly = (
  amount: number,
  paidBy: string,
  splitParticipantsIds: string[]
) => {
  const participantsIds = shuffle(splitParticipantsIds);

  const evenlySharedAmount = Math.floor(amount / participantsIds.length);
  let centsCorrection = amount - Math.abs(evenlySharedAmount) * participantsIds.length;
  logger.info("centsCorrection", centsCorrection);
  const result = participantsIds.map((id) => {
    const split = {
      participantId: id,
      participantShare: 1,
      participantAmount:
        id === paidBy
          ? amount - evenlySharedAmount
          : -1 * (evenlySharedAmount + (centsCorrection > 0 ? 1 : 0))
    };
    centsCorrection--;
    return split;
  });
  logger.info("result", result);
  return { splits: result };
};

export interface ParticipantSplit {
  participantId: string;
  share: number;
}
const computeExpenseSplitsByAmount = (
  expenseAmount: number,
  paidBy: string,
  isReimbursement: boolean,
  participantsSplit: ParticipantSplit[]
) => {
  const totalSplit = participantsSplit
    .map((split) => split.share)
    .reduce((acc, cur) => acc + cur, 0);
  if (expenseAmount !== totalSplit) {
    logger.error(expenseAmount, totalSplit);
    throw Error("Total amount !== expense amount");
  }
  // if createReimbursement use createReimbursement remote ?
  if (isReimbursement) {
    const result = participantsSplit.map((split) => {
      return {
        participantId: split.participantId,
        participantShare: split.participantId === paidBy ? expenseAmount : -1 * expenseAmount,
        participantAmount: split.participantId === paidBy ? expenseAmount : -1 * expenseAmount
      };
    });

    logger.info("result", result);
    return { splits: result };
  }
  const result = participantsSplit.map((split) => {
    return {
      participantId: split.participantId,
      participantShare: split.share,
      participantAmount:
        split.participantId === paidBy ? expenseAmount - split.share : -1 * split.share
    };
  });

  logger.info("result", result);
  return { splits: result };
};

const computeExpenseSplitsByPercentage = (
  expenseAmount: number,
  paidBy: string,
  participantsSplit: ParticipantSplit[]
) => {
  const totalPercentage = participantsSplit
    .map((split) => split.share)
    .reduce((acc, cur) => acc + cur, 0);
  if (100 !== totalPercentage) {
    throw Error("Total percentage !== 100");
  }

  const result = participantsSplit.map((split) => {
    return {
      participantId: split.participantId,
      participantShare: split.share,
      participantAmount:
        split.participantId === paidBy
          ? expenseAmount - (expenseAmount * split.share) / 100
          : -1 * ((expenseAmount * split.share) / 100)
    };
  });

  logger.info("result", result);
  return { splits: result };
};

const computeExpenseSplitsByShares = (
  expenseAmount: number,
  paidBy: string,
  participantsSplit: ParticipantSplit[]
) => {
  const totalShares = participantsSplit
    .map((split) => split.share)
    .reduce((acc, cur) => acc + cur, 0);
  const result = participantsSplit.map((split) => {
    const participantShare = split.share / totalShares;
    return {
      participantId: split.participantId,
      participantShare: split.share,
      participantAmount:
        split.participantId === paidBy
          ? expenseAmount - expenseAmount * participantShare
          : -1 * (expenseAmount * participantShare)
    };
  });

  logger.info("result", result);
  return { splits: result };
};
