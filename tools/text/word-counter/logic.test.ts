import { describe, expect, it } from "vitest";

import {
  analyzeText,
  countCharacters,
  countParagraphs,
  countSentences,
  extractWords,
  formatDuration,
  topKeywords,
} from "./logic";

describe("extractWords", () => {
  it("ignores punctuation and extra whitespace", () => {
    expect(extractWords("  Hello,   world!  ")).toEqual(["Hello", "world"]);
  });

  it("counts a contraction once and hyphenated parts separately", () => {
    expect(extractWords("Don't stop")).toEqual(["Don't", "stop"]);
    expect(extractWords("well-known")).toEqual(["well", "known"]);
  });

  it("returns nothing for empty or whitespace-only text", () => {
    expect(extractWords("")).toEqual([]);
    expect(extractWords(" \n\t ")).toEqual([]);
  });
});

describe("countCharacters", () => {
  it("counts an emoji as one character", () => {
    expect(countCharacters("hi 👋🏽")).toBe(4);
  });
});

describe("countSentences", () => {
  it("splits on sentence punctuation", () => {
    expect(countSentences("One. Two? Three!")).toBe(3);
  });

  it("returns 0 for blank text", () => {
    expect(countSentences("   ")).toBe(0);
  });
});

describe("countParagraphs", () => {
  it("splits on blank lines, including ones with spaces", () => {
    expect(countParagraphs("First.\n\nSecond.\n  \nThird.")).toBe(3);
  });

  it("treats single line breaks as the same paragraph", () => {
    expect(countParagraphs("Line one\nline two")).toBe(1);
  });
});

describe("analyzeText", () => {
  it("returns zeros for empty text", () => {
    expect(analyzeText("")).toEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      readingSeconds: 0,
      speakingSeconds: 0,
    });
  });

  it("counts a short passage", () => {
    const stats = analyzeText("The quick fox.\n\nIt jumps high.");
    expect(stats.words).toBe(6);
    expect(stats.characters).toBe(30);
    expect(stats.charactersNoSpaces).toBe(24);
    expect(stats.sentences).toBe(2);
    expect(stats.paragraphs).toBe(2);
    expect(stats.lines).toBe(3);
  });

  it("estimates reading time from word count", () => {
    const text = Array.from({ length: 238 }, () => "word").join(" ");
    expect(analyzeText(text).readingSeconds).toBe(60);
  });
});

describe("topKeywords", () => {
  it("ranks words by frequency, skipping stop words and case", () => {
    expect(
      topKeywords("Cats and dogs. The cats sleep. CATS eat; dogs bark.", 2),
    ).toEqual([
      { word: "cats", count: 3 },
      { word: "dogs", count: 2 },
    ]);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "0 sec"],
    [45, "45 sec"],
    [60, "1 min"],
    [150, "3 min"],
    [3600, "1 hr"],
    [3900, "1 hr 5 min"],
  ])("formats %i seconds as %s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});
