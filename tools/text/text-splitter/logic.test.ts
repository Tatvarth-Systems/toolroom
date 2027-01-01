import { describe, expect, it } from "vitest";

import {
  DEFAULT_SPLIT_OPTIONS,
  labelPart,
  splitText,
  type SplitOptions,
} from "./logic";

/** Splits with the defaults plus the given changes and returns the texts. */
const split = (text: string, change: Partial<SplitOptions>): string[] =>
  splitText(text, { ...DEFAULT_SPLIT_OPTIONS, ...change }).map(
    (part) => part.text,
  );

describe("splitText", () => {
  it("keeps text that fits in one part", () => {
    const text = "word ".repeat(56).trim();
    expect(text).toHaveLength(279);
    expect(splitText(text, DEFAULT_SPLIT_OPTIONS)).toEqual([
      { text, characters: 279 },
    ]);
  });

  it("returns no parts for empty text", () => {
    expect(splitText("  \n", DEFAULT_SPLIT_OPTIONS)).toEqual([]);
  });

  it("splits by characters at spaces", () => {
    expect(split("one two three four", { size: 9, label: "none" })).toEqual([
      "one two",
      "three",
      "four",
    ]);
  });

  it("cuts inside words when asked, or when a word is longer than the limit", () => {
    expect(
      split("abcdefgh ij", { size: 4, label: "none", keepWords: false }),
    ).toEqual(["abcd", "efgh", "ij"]);
    expect(split("abcdefgh", { size: 3, label: "none" })).toEqual([
      "abc",
      "def",
      "gh",
    ]);
  });

  it("keeps every labelled part within the limit", () => {
    const text = Array.from({ length: 60 }, (_, i) => `word${i}`).join(" ");
    const parts = splitText(text, { ...DEFAULT_SPLIT_OPTIONS, size: 40 });
    expect(parts.length).toBeGreaterThan(9);
    for (const part of parts) expect(part.characters).toBeLessThanOrEqual(40);
    expect(parts[0].text).toMatch(/ \(1\/\d+\)$/);
    expect(parts.at(-1)!.text).toMatch(
      new RegExp(`\\(${parts.length}/${parts.length}\\)$`),
    );
  });

  it("counts an emoji with a skin tone as one character", () => {
    const parts = splitText("👍🏽👍🏽 👍🏽", {
      ...DEFAULT_SPLIT_OPTIONS,
      size: 2,
      label: "none",
    });
    expect(parts).toEqual([
      { text: "👍🏽👍🏽", characters: 2 },
      { text: "👍🏽", characters: 1 },
    ]);
  });

  it("splits by words, lines and sentences", () => {
    expect(
      split("a b\nc d e", { by: "words", size: 2, label: "none" }),
    ).toEqual(["a b", "c d", "e"]);
    expect(split("1\n\n2\n3", { by: "lines", size: 2, label: "none" })).toEqual(
      ["1\n2", "3"],
    );
    expect(
      split("First one. Second one! Third one?", {
        by: "sentences",
        size: 2,
        label: "none",
      }),
    ).toEqual(["First one. Second one!", "Third one?"]);
  });

  it("leaves a single part unlabelled", () => {
    expect(split("short", { size: 100 })).toEqual(["short"]);
  });
});

describe("labelPart", () => {
  it("writes each label style", () => {
    expect(labelPart("x", "start", 2, 5)).toBe("2/5 x");
    expect(labelPart("x", "end", 2, 5)).toBe("x (2/5)");
    expect(labelPart("x", "part", 2, 5)).toBe("Part 2 of 5: x");
  });
});
