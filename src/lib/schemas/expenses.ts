import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

export const expenseCreateSchema = v.object({
  name: v.string(),
  amount: v.pipe(
    v.number(),
    v.transform((input) => input * 100),
    v.minValue(1),
    v.maxValue(99999999)
  ),
  paidBy: v.string(),
  isReimbursement: v.boolean(),
  splitMode: v.enum(SplitMode),
  expenseDate: v.pipe(
    v.string(),
    v.transform((input) => {
      const [year, month, day] = input.split("-").map(Number);
      return new Date(year, month - 1, day);
    })
  ),
  participants: v.pipe(
    v.array(
      v.object({
        id: v.string(),
        checked: v.boolean(),
        share: v.pipe(v.number(), v.minValue(0.01), v.maxValue(999999.99))
      })
    ),
    v.minLength(2)
  )
});
