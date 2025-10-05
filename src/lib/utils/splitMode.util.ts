import { SplitMode } from "../../generated/prisma/enums";

export const parseSplitMode = (splitMode: string): SplitMode => {
  switch (splitMode) {
    case "EVENLY":
      return SplitMode.EVENLY;
    case "BY_AMOUNT":
      return SplitMode.BY_AMOUNT;
    case "BY_PERCENTAGE":
      return SplitMode.BY_PERCENTAGE;
    case "BY_SHARES":
      return SplitMode.BY_SHARES;
    default:
      throw Error("Unparsable splitMode" + splitMode);
  }
};
