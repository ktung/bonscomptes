import * as v from "valibot";
import { SplitMode } from "../../generated/prisma/enums";

export const expenseCreateSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty()),
  amount: v.pipe(
    v.number(),
    v.minValue(0.01),
    v.transform((n) => Math.round(n * 100)),
    v.maxValue(99999999)
  ),
  paidBy: v.string(),
  expenseDate: v.pipe(
    v.string(),
    v.transform((input) => {
      const [year, month, day] = input.split("-").map(Number);
      return new Date(year, month - 1, day);
    })
  ),
  isReimbursement: v.pipe(
    v.picklist(["true", "false"]),
    v.transform((v) => v === "true")
  ),
  splitMode: v.enum(SplitMode),
  participants: v.pipe(
    v.array(
      v.object({
        id: v.string(),
        checked: v.optional(v.boolean(), false),
        // share: v.pipe(v.number(), v.minValue(0.01), v.maxValue(999999.99))
        share: v.optional(v.number(), 0)
      })
    ),
    v.minLength(2)
  )
});

export const expenseUpdateSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty()),
  amount: v.pipe(
    v.number(),
    v.transform((n) => Math.round(n * 100))
  ),
  paidBy: v.pipe(v.string()),
  expenseDate: v.pipe(
    v.string(),
    v.transform((s) => new Date(s))
  ),
  isReimbursement: v.pipe(
    v.picklist(["true", "false"]),
    v.transform((v) => v === "true")
  ),
  splitMode: v.enum(SplitMode),
  participants: v.optional(
    v.array(
      v.object({
        id: v.string(),
        checked: v.optional(v.boolean(), false),
        share: v.optional(v.number(), 0)
      })
    ),
    []
  )
});
