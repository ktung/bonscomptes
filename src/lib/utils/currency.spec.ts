import { describe, expect, test } from "vitest";
import { format } from "./currency";

describe("currency", () => {
  test.each([
    [2, "0.02"],
    [13, "0.13"],
    [777, "7.77"],
    [-1750, "-17.50"]
  ])("format(%i) -> %s", (value, formattedValue) => {
    expect(format(value)).toBe(formattedValue);
  });
});
