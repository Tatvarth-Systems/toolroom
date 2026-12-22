import { describe, expect, it } from "vitest";

import {
  describeDuration,
  FAST_GUESSES,
  secondsToGuess,
} from "../_kit/guess-time";
import { generatePassphrase, passphraseBits, WORD_COUNT } from "./logic";
import { WORDS } from "./words";

describe("word list", () => {
  it("is complete, without repeats or characters that clash with a separator", () => {
    expect(WORDS).toHaveLength(WORD_COUNT);
    expect(new Set(WORDS).size).toBe(WORD_COUNT);
    expect(WORDS.filter((word) => !/^[a-z]{3,9}$/.test(word))).toEqual([]);
  });
});

describe("generatePassphrase", () => {
  const list = ["apple", "brick", "cloud"];
  /** Returns the given numbers one after another in place of random ones. */
  const picks = (...values: number[]) => {
    let index = 0;
    return () => values[index++];
  };

  it("joins words with the chosen separator", () => {
    expect(
      generatePassphrase(
        list,
        { words: 3, separator: "-", capitals: false, digit: false },
        picks(2, 0, 0),
      ),
    ).toBe("cloud-apple-apple");
  });

  it("adds capitals and a digit after a random word", () => {
    expect(
      generatePassphrase(
        list,
        { words: 3, separator: " ", capitals: true, digit: true },
        picks(0, 1, 2, 1, 7),
      ),
    ).toBe("Apple Brick7 Cloud");
  });

  it("draws from the real list", () => {
    const phrase = generatePassphrase(WORDS, {
      words: 6,
      separator: "-",
      capitals: false,
      digit: false,
    });
    expect(phrase.split("-")).toHaveLength(6);
    for (const word of phrase.split("-")) expect(WORDS).toContain(word);
  });
});

it("matches the strengths in the article", () => {
  expect(
    [3, 4, 5, 6, 7, 8].map((words) => passphraseBits({ words, digit: false })),
  ).toEqual([38, 51, 64, 77, 90, 103]);
  expect(passphraseBits({ words: 6, digit: true })).toBe(83);
  expect(
    [3, 4, 5, 6, 7].map((words) =>
      describeDuration(
        secondsToGuess(passphraseBits({ words, digit: false }), FAST_GUESSES),
      ),
    ),
  ).toEqual([
    "14 seconds",
    "1 day",
    "29 years",
    "239 thousand years",
    "more than a billion years",
  ]);
});
