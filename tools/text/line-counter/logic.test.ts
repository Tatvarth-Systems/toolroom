import { describe, expect, it } from "vitest";

import { lineStats, repeatedLines } from "./logic";

const EXACT = { ignoreCase: false, trim: false };
const LOOSE = { ignoreCase: true, trim: true };

describe("lineStats", () => {
  it("returns zeros for empty text", () => {
    expect(lineStats("", EXACT)).toEqual({
      total: 0,
      filled: 0,
      blank: 0,
      unique: 0,
      repeated: 0,
      longest: null,
      shortest: null,
      averageLength: 0,
    });
  });

  it("counts blank lines, including ones with only spaces", () => {
    const stats = lineStats("one\n\n  \ntwo\n", EXACT);
    expect(stats.total).toBe(4);
    expect(stats.filled).toBe(2);
    expect(stats.blank).toBe(2);
  });

  it("finds the longest and shortest filled lines", () => {
    const stats = lineStats("abc\na\nabcdef", EXACT);
    expect(stats.longest).toEqual({ line: 3, text: "abcdef", length: 6 });
    expect(stats.shortest).toEqual({ line: 2, text: "a", length: 1 });
    expect(stats.averageLength).toBeCloseTo(10 / 3);
  });

  it("counts repeats exactly or loosely", () => {
    const text = "Apple\napple \nApple\nPear";
    expect(lineStats(text, EXACT)).toMatchObject({ unique: 3, repeated: 1 });
    expect(lineStats(text, LOOSE)).toMatchObject({ unique: 2, repeated: 2 });
  });
});

describe("repeatedLines", () => {
  it("lists repeats with their line numbers, most frequent first", () => {
    expect(repeatedLines("b\na\nb\na\nb\nc", EXACT)).toEqual([
      { text: "b", count: 3, lines: [1, 3, 5] },
      { text: "a", count: 2, lines: [2, 4] },
    ]);
  });
});
