import { describe, expect, it } from "vitest";

import { ALL_STYLES } from "./fancy-styles";
import { applyLine, missingLetters, toPlain } from "./letter-styles";

const STYLES = Object.values(ALL_STYLES).flat();
const TEXT = "The quick brown fox jumps over 13 lazy dogs";

describe("ALL_STYLES", () => {
  it("has names and ids of its own for each style", () => {
    expect(new Set(STYLES.map(({ id }) => id)).size).toBe(STYLES.length);
    expect(new Set(STYLES.map(({ name }) => name)).size).toBe(STYLES.length);
  });

  it("changes text, with letters that exist, and leaves empty text empty", () => {
    for (const { id, apply } of STYLES) {
      expect(apply(TEXT), id).not.toBe(TEXT);
      expect(apply(TEXT), id).not.toMatch(/\p{Cn}|undefined/u);
      expect(apply(""), id).toBe("");
    }
  });

  it("can be undone for all styles of letters", () => {
    const small = TEXT.toLowerCase();
    for (const { id, apply } of [
      ...ALL_STYLES.letters,
      ...ALL_STYLES.boxes,
      ...ALL_STYLES.lines,
    ])
      expect(toPlain(apply(small), true).toLowerCase(), id).toBe(small);
  });
});

describe("missingLetters", () => {
  it("names letters without a form", () => {
    expect(missingLetters("quad", "lowered")).toEqual(["q", "d"]);
    expect(missingLetters("Quiz x", "small-caps")).toEqual([]);
    expect(missingLetters("bold 1", "bold-sans")).toEqual([]);
    expect(missingLetters("italic 1", "italic")).toEqual(["1"]);
  });
});

describe("applyLine", () => {
  it("goes through spaces on request, but not through line breaks", () => {
    expect(applyLine("a b\nc", "strike", true)).toBe(
      "a\u0336 \u0336b\u0336\nc\u0336",
    );
    expect(applyLine("a b", "strike")).toBe("a\u0336 b\u0336");
  });
});
