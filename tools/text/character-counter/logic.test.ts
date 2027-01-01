import { describe, expect, it } from "vitest";

import {
  characterStats,
  checkLimit,
  LIMIT_PRESETS,
  lineLengths,
  splitAtLimit,
} from "./logic";

describe("characterStats", () => {
  it("counts © and ™ as signs and ❤️ as an emoji", () => {
    expect(characterStats("©™❤️☝🏽1️⃣")).toMatchObject({
      emoji: 3,
      punctuation: 2,
    });
  });

  it("returns zeros for empty text", () => {
    expect(characterStats("")).toEqual({
      characters: 0,
      noSpaces: 0,
      words: 0,
      lines: 0,
      letters: 0,
      digits: 0,
      spaces: 0,
      punctuation: 0,
      emoji: 0,
      utf8Bytes: 0,
      utf16Units: 0,
    });
  });

  it("sorts characters into kinds", () => {
    const stats = characterStats("Pay ₹500 now! 👍🏽");
    expect(stats.characters).toBe(15);
    expect(stats.spaces).toBe(3);
    expect(stats.noSpaces).toBe(12);
    expect(stats.letters).toBe(6);
    expect(stats.digits).toBe(3);
    expect(stats.punctuation).toBe(2);
    expect(stats.emoji).toBe(1);
    expect(stats.words).toBe(3);
  });

  it("measures the stored size and JavaScript length separately", () => {
    const stats = characterStats("a😀");
    expect(stats.characters).toBe(2);
    expect(stats.utf16Units).toBe(3);
    expect(stats.utf8Bytes).toBe(5);
  });

  it("counts a Devanagari syllable as one character", () => {
    expect(characterStats("नमस्ते").characters).toBe(3);
    expect(characterStats("नमस्ते").letters).toBe(3);
  });
});

describe("checkLimit", () => {
  it("reports room left within the limit", () => {
    expect(checkLimit(50, 60)).toEqual({
      limit: 60,
      count: 50,
      remaining: 10,
      over: 0,
      percent: (50 / 60) * 100,
    });
  });

  it("reports how far over the limit the text is", () => {
    const check = checkLimit(165, 160);
    expect(check.over).toBe(5);
    expect(check.remaining).toBe(0);
    expect(check.percent).toBe(100);
  });
});

describe("splitAtLimit", () => {
  it("never splits an emoji in half", () => {
    expect(splitAtLimit("ab👍🏽cd", 3)).toEqual({ fits: "ab👍🏽", overflow: "cd" });
  });
});

describe("lineLengths", () => {
  it("counts each line on its own", () => {
    expect(lineLengths("Short\nA longer line\n")).toEqual([
      { line: 1, text: "Short", characters: 5 },
      { line: 2, text: "A longer line", characters: 13 },
    ]);
  });
});

describe("LIMIT_PRESETS", () => {
  it("use unique ids", () => {
    const ids = LIMIT_PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
