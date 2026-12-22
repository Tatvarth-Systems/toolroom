import { describe, expect, it } from "vitest";

import {
  countGraphemes,
  extractWords,
  graphemes,
  sentences,
  utf8Bytes,
  wordTokens,
} from "./segment";

describe("words", () => {
  it("skips punctuation and keeps positions", () => {
    expect(wordTokens("Hi, you!")).toEqual([
      { word: "Hi", index: 0 },
      { word: "you", index: 4 },
    ]);
  });

  it("counts a contraction once", () => {
    expect(extractWords("Don't panic.")).toEqual(["Don't", "panic"]);
  });
});

describe("graphemes", () => {
  it("treats emoji with skin tones and flags as one character", () => {
    expect(countGraphemes("👋🏽🇮🇳")).toBe(2);
    expect(graphemes("नमस्ते")).toHaveLength(3);
  });

  it("returns 0 for empty text", () => {
    expect(countGraphemes("")).toBe(0);
  });
});

describe("sentences", () => {
  it("splits on sentence punctuation and keeps where each starts", () => {
    expect(sentences("One. Two?  Three!").map((s) => s.index)).toEqual([
      0, 5, 11,
    ]);
  });

  it("returns nothing for blank text", () => {
    expect(sentences("  \n ")).toEqual([]);
  });
});

describe("utf8Bytes", () => {
  it("counts multi-byte characters", () => {
    expect(utf8Bytes("a")).toBe(1);
    expect(utf8Bytes("₹")).toBe(3);
    expect(utf8Bytes("😀")).toBe(4);
  });
});
