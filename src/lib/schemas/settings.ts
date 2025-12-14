import * as v from "valibot";

const minDeletionDate = new Date();
minDeletionDate.setMonth(minDeletionDate.getMonth() + 1);
export const settingsFormSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(2)),
  description: v.nullish(v.string()),
  deletionDate: v.pipe(v.date(), v.minValue(minDeletionDate)),
  participantIds: v.array(v.optional(v.string())),
  participants: v.array(v.string())
});
