import { describe, expect, it } from "vitest";
import { computeSuggestedReimbursements } from "./reimbursement.util";

describe("computeSuggestedReimbursements", () => {
  it("should compute correct reimbursements for a simple case", () => {
    const participants = [
      { id: "1", name: "Anna", balance: -10 },
      { id: "2", name: "Emma", balance: 10 }
    ];

    const result = computeSuggestedReimbursements(participants);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      from: { participantId: "1", participantName: "Anna" },
      to: { participantId: "2", participantName: "Emma" },
      amount: 10
    });
  });

  it("should throw error if total balance is not zero", () => {
    const participants = [
      { id: "1", name: "Anna", balance: -10 },
      { id: "2", name: "Emma", balance: 15 }
    ];

    expect(() => {
      computeSuggestedReimbursements(participants);
    }).toThrow("Total balance is not zero");
  });
});
