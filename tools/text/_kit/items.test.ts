import { describe, expect, it } from "vitest";

import { splitItems } from "./items";

describe("splitItems", () => {
  it("splits by lines, commas or any common separator, dropping empty items", () => {
    expect(splitItems("a\n\nb\n", "lines")).toEqual(["a", "b"]);
    expect(splitItems("a, b,,c\nd", "commas")).toEqual(["a", " b", "c", "d"]);
    expect(splitItems("a;b\tc,d", "any")).toEqual(["a", "b", "c", "d"]);
  });

  it("guesses lines for a column and separators for a single line", () => {
    expect(splitItems("a, b\nc", "auto")).toEqual(["a, b", "c"]);
    expect(splitItems("a, b; c\n", "auto")).toEqual(["a", " b", " c"]);
  });
});
