import { describe, expect, it } from "vitest";

import { DEFAULT_SPACE_OPTIONS, removeExtraSpaces } from "./logic";

const clean = (text: string, changes = {}) =>
  removeExtraSpaces(text, { ...DEFAULT_SPACE_OPTIONS, ...changes });

describe("removeExtraSpaces", () => {
  it("collapses runs of spaces and tabs and trims each line", () => {
    expect(clean("  Hello    world \t!  \nnext\t\tline ")).toEqual({
      text: "Hello world !\nnext line",
      removed: 10,
    });
  });

  it("turns no-break and thin spaces into ordinary spaces", () => {
    expect(clean("₹\u00a0500\u2009crore").text).toBe("₹ 500 crore");
    expect(clean("a\u00a0b", { specialSpaces: false }).text).toBe("a\u00a0b");
  });

  it("keeps indentation when lines are not trimmed", () => {
    expect(clean("    if  (x)   {", { trim: false }).text).toBe("    if (x) {");
  });

  it("squeezes several blank lines down to one", () => {
    expect(clean("one\n\n\n  \n\ntwo\n\nthree").text).toBe(
      "one\n\ntwo\n\nthree",
    );
  });

  it("removes every blank line when asked", () => {
    expect(
      clean("\n\none\n\n\ntwo\r\n\r\nthree", { blankLines: "remove" }).text,
    ).toBe("one\ntwo\r\nthree");
  });

  it("keeps blank lines when asked", () => {
    expect(clean("a\n\n\nb", { blankLines: "keep" }).text).toBe("a\n\n\nb");
  });

  it("removes a space before punctuation when asked", () => {
    expect(
      clean("Hello , world ! (yes )", { beforePunctuation: true }).text,
    ).toBe("Hello, world! (yes)");
  });

  it("drops blank lines at the very start and end", () => {
    expect(clean("\n\n  text  \n\n").text).toBe("text");
  });

  it("counts an emoji as one removed character only when it is removed", () => {
    expect(clean("👍🏽  ok").removed).toBe(1);
  });
});
