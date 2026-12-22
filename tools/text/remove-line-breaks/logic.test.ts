import { describe, expect, it } from "vitest";

import { DEFAULT_BREAK_OPTIONS, removeLineBreaks } from "./logic";

const join = (text: string, changes = {}) =>
  removeLineBreaks(text, { ...DEFAULT_BREAK_OPTIONS, ...changes });

describe("removeLineBreaks", () => {
  it("joins lines within paragraphs and keeps the blank line between them", () => {
    expect(
      join("The quick brown\nfox jumps.\n\n\nA second\nparagraph."),
    ).toEqual({
      text: "The quick brown fox jumps.\n\nA second paragraph.",
      removed: 3,
    });
  });

  it("joins everything into one line", () => {
    expect(join("one\ntwo\n\nthree", { mode: "all" }).text).toBe(
      "one two three",
    );
  });

  it("rejoins a word split by a hyphen at the end of a line", () => {
    expect(join("the infor-\nmation age").text).toBe("the information age");
    expect(join("the infor-\nmation", { fixHyphens: false }).text).toBe(
      "the infor- mation",
    );
  });

  it("keeps the hyphen before a capital, as in a name", () => {
    expect(join("Jean-\nPaul").text).toBe("Jean-Paul");
  });

  it("keeps list items on their own lines", () => {
    expect(
      join("Bring:\n• a pen\n• your ID card\nand arrive\nearly.\n1. Sign in")
        .text,
    ).toBe("Bring:\n• a pen\n• your ID card and arrive early.\n1. Sign in");
  });

  it("guesses paragraph starts after sentence ends when asked", () => {
    expect(
      join("It ended.\nThen it\nbegan again.", { guessParagraphs: true }).text,
    ).toBe("It ended.\nThen it began again.");
  });

  it("joins without spaces for languages written without them", () => {
    expect(join("日本語の\n文章", { joinWithSpace: false }).text).toBe(
      "日本語の文章",
    );
  });

  it("tidies spaces around joined lines and keeps Windows line endings", () => {
    expect(join("  one  \r\n two \r\n\r\nthree").text).toBe(
      "one two\r\n\r\nthree",
    );
  });

  it("returns empty text unchanged", () => {
    expect(join("")).toEqual({ text: "", removed: 0 });
  });
});
