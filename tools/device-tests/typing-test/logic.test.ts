import { describe, expect, it } from "vitest";

import {
  cleanTyped,
  countStrokes,
  hardest,
  isComplete,
  NO_STROKES,
  pickWords,
  scoreTyping,
  wordsOf,
} from "./logic";
import { TEXTS } from "./texts";

const WORDS = ["the", "cat", "sat"];

/** Types a text letter by letter. */
const typeAll = (text: string, words: readonly string[]) =>
  [...text].reduce(
    ({ strokes, typed }, sign) => ({
      strokes: countStrokes(strokes, typed, typed + sign, words),
      typed: typed + sign,
    }),
    { strokes: NO_STROKES, typed: "" },
  ).strokes;

describe("texts", () => {
  it("has only signs that every keyboard has", () => {
    expect(TEXTS.en.join("")).toMatch(/^[A-Za-z ,.]+$/);
    expect(TEXTS.hi.join("")).toMatch(/^[\u0900-\u097f ,]+$/);
  });
  it("starts with another text each round and never runs out", () => {
    const first = pickWords("en", "", 0, 2200);
    expect(first.length).toBeGreaterThanOrEqual(2200);
    expect(pickWords("en", "", 1, 10)[0]).not.toBe(first[0]);
    expect(pickWords("own", " a  b\nc ", 0, 100)).toEqual(["a", "b", "c"]);
  });
});

describe("keystrokes", () => {
  it("counts each letter at the moment it was typed", () =>
    expect(typeAll("the cat", WORDS)).toEqual({
      all: 7,
      right: 7,
      missed: {},
    }));
  it("keeps a corrected mistake in the accuracy", () => {
    let strokes = typeAll("thr", WORDS);
    strokes = countStrokes(strokes, "thr", "th", WORDS);
    strokes = countStrokes(strokes, "th", "the", WORDS);
    expect(strokes).toEqual({ all: 4, right: 3, missed: { e: 1 } });
    expect(hardest(strokes)).toEqual(["e (1)"]);
  });
  it("expects a space at the end of a word", () => {
    const strokes = typeAll("thee", WORDS);
    expect(strokes.right).toBe(3);
    expect(hardest(strokes)).toEqual([]);
  });
  it("treats both ways of writing a Hindi letter as the same", () => {
    const words = wordsOf("पहाड़ बड़ा");
    const typed = "पहा\u095c ब\u095cा";
    expect(typeAll(typed, words).missed).toEqual({});
    expect(scoreTyping(typed, words, NO_STROKES, 60).wrongWords).toBe(0);
  });
});

describe("result", () => {
  it("counts only correct words", () => {
    const result = scoreTyping("the cot sat", WORDS, NO_STROKES, 60);
    // "the " and "sat" are 7 characters.
    expect(result.net).toBeCloseTo(7 / 5);
    expect(result.gross).toBeCloseTo(11 / 5);
    expect(result.wrongWords).toBe(1);
  });
  it("counts a word that the clock cut off", () =>
    expect(scoreTyping("the ca", WORDS, NO_STROKES, 60).net).toBeCloseTo(
      6 / 5,
    ));
  it("survives an empty test", () =>
    expect(scoreTyping("", WORDS, NO_STROKES, 0)).toMatchObject({
      net: 0,
      accuracy: 0,
      hourly: 0,
      wrongWords: 0,
    }));
  it("ends after the last word", () => {
    expect(isComplete("the cat sa", WORDS)).toBe(false);
    expect(isComplete("the cat sat", WORDS)).toBe(true);
    expect(isComplete("the cat sit ", WORDS)).toBe(true);
    expect(isComplete("banana", ["a"])).toBe(false);
  });
  it("allows one space at a time", () =>
    expect(cleanTyped("  the  cat\n")).toBe("the cat "));
});

describe("examples on the page", () => {
  it("has the example with 40 words a minute right", () => {
    // 100 words of 3 letters make 400 characters; the last word is wrong.
    const words = Array.from({ length: 101 }, () => "cat");
    const typed = `${"cat ".repeat(100)}${"x".repeat(20)}`;
    const result = scoreTyping(typed, words, NO_STROKES, 120);
    expect([result.net, result.gross]).toEqual([40, 42]);
  });
  it("has the key depressions right", () =>
    expect([25, 30, 35, 40].map((speed) => speed * 5 * 60)).toEqual([
      7500, 9000, 10_500, 12_000,
    ]));
});
