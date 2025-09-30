import { shuffle } from "$lib/utils/list.util";
import { logger } from "$lib/utils/logger";
import { SplitMode } from "../../generated/prisma/enums";

export const computeExpenseSplits = (
  amount: number,
  splitMode: SplitMode,
  paidBy: string,
  splitParticipantsIds: string[]
) => {
  if (splitMode !== SplitMode.EVENLY) {
    throw Error("SplitMode not supported");
  }
  if (splitParticipantsIds.length < 2) {
    throw Error("Should contain at least 2 participants");
  }
  if (!splitParticipantsIds.includes(paidBy)) {
    throw Error("Payer should be a participant");
  }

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
