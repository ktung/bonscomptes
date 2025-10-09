import { describe, expect, it } from "vitest";
import { shuffle } from "./list.util";

describe("shuffle", () => {
  it("shuffle empty list", () => {
    expect(shuffle([])).toStrictEqual([]);
  });

  it("shuffle list", () => {
    const original = ["0", "1", "2", "3"];

    const result = shuffle(original);
    expect(result.length).toBe(original.length);
    expect(result.every((el) => original.includes(el))).toBeTruthy();
  });

  it("single element array should remain unchanged", () => {
    const original = ["single"];
    expect(shuffle([...original])).toStrictEqual(original);
  });
});
