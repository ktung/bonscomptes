import * as v from "valibot";

const SuggestedReimbursementParticipantSchema = v.object({
  participantId: v.string(),
  participantName: v.string()
});
export const SuggestedReimbursementSchema = v.object({
  from: SuggestedReimbursementParticipantSchema,
  to: SuggestedReimbursementParticipantSchema,
  amount: v.number()
});

export type SuggestedReimbursementType = v.InferInput<typeof SuggestedReimbursementSchema>;
