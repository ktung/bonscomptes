import { describe, expect, it } from "vitest";
import { computeSuggestedReimbursements } from "./reimbursement.util";

describe("computeSuggestedReimbursements", () => {
  it("should compute correct reimbursements for a simple case", () => {
    const participants = [
      { id: "1", name: "Alice", balance: -10, centsCorrection: 0 },
      { id: "2", name: "Bob", balance: 10, centsCorrection: 0 }
    ];

    const result = computeSuggestedReimbursements(participants);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      from: { participantId: "1", participantName: "Alice" },
      to: { participantId: "2", participantName: "Bob" },
      amount: -10
    });
  });

  it("should throw error if total balance is not zero", () => {
    const participants = [
      { id: "1", name: "Alice", balance: -10, centsCorrection: 0 },
      { id: "2", name: "Bob", balance: 15, centsCorrection: 0 }
    ];

    expect(() => {
      computeSuggestedReimbursements(participants);
    }).toThrow("Total balance is not zero");
  });
});
