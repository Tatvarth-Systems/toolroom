import { describe, expect, it } from "vitest";

import { DEFAULT_WRAP_OPTIONS, wrapText, type WrapOptions } from "./logic";

/** Wraps with the defaults plus the given changes. */
const wrap = (text: string, change: Partial<WrapOptions> = {}) =>
  wrapText(text, { ...DEFAULT_WRAP_OPTIONS, ...change });

describe("wrapText", () => {
  it("returns nothing for empty text", () => {
    expect(wrap("")).toEqual({ text: "", longLines: 0 });
  });

  it("wraps at the width and keeps paragraphs apart", () => {
    expect(
      wrap("one two three four five\n\nsix seven", { width: 10 }).text,
    ).toBe("one two\nthree four\nfive\n\nsix seven");
  });

  it("reflows lines that were wrapped, or keeps them when asked", () => {
    expect(wrap("aaa bbb\nccc", { width: 10 }).text).toBe("aaa bbb\nccc");
    expect(wrap("aaaa bbbb\ncc", { width: 14 }).text).toBe("aaaa bbbb cc");
    const long = `${"word ".repeat(14).trim()}\nmore words`;
    expect(wrap(long, { width: 40 }).text.split("\n").at(-1)).toBe(
      "word word word word word word more words",
    );
    expect(wrap(long, { width: 100, reflow: false }).text).toBe(long);
  });

  it("keeps short lines such as a sign-off on their own", () => {
    expect(wrap("Regards,\nArjun").text).toBe("Regards,\nArjun");
  });

  it("keeps email quote marks on every line", () => {
    expect(wrap("> one two three four", { width: 12 }).text).toBe(
      "> one two\n> three four",
    );
  });

  it("hangs list items under their text and starts a new item at each marker", () => {
    expect(wrap("- one two three\n- four", { width: 10 }).text).toBe(
      "- one two\n  three\n- four",
    );
    expect(wrap("1. alpha beta gamma", { width: 12 }).text).toBe(
      "1. alpha\n   beta\n   gamma",
    );
  });

  it("leaves code fences untouched", () => {
    const code =
      "```\nconst value = someFunction(argumentOne, argumentTwo);\n```";
    expect(wrap(code, { width: 20 }).text).toBe(code);
  });

  it("leaves a long word on its own line, or cuts it when asked", () => {
    expect(
      wrap("see https://example.com/very/long/path ok", { width: 12 }),
    ).toEqual({
      text: "see\nhttps://example.com/very/long/path\nok",
      longLines: 1,
    });
    expect(wrap("abcdefghij", { width: 4, breakLongWords: true }).text).toBe(
      "abcd\nefgh\nij",
    );
  });

  it("keeps Windows line endings and a final line break", () => {
    expect(wrap("a b c\r\n", { width: 3 }).text).toBe("a b\r\nc\r\n");
  });
});
