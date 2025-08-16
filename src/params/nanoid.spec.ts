import { randomId } from "$lib/utils/randomid";
import { describe, expect, it } from "vitest";
import { match } from "./nanoid";

describe("nanoid param matcher", () => {
  it("returns true with randomid", () => {
    expect(match(randomId())).toBeTruthy();
  });

  it.each(["", "a", "------"])("returns false for %s", (param: string) => {
    expect(match(param)).toBeFalsy();
  });
});
