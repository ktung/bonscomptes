import { describe, it, expect } from "vitest";
import { randomId } from "./randomid";

describe("randomId", () => {
  it("randomId length 21", () => {
    expect(randomId().length).toBe(21);
  });
});
