import { describe, expect, it } from "vitest";

import {
  describeDuration,
  FAST_GUESSES,
  levelFromBits,
  secondsToGuess,
} from "./guess-time";

describe("describeDuration", () => {
  it("rounds to everyday words", () => {
    expect(describeDuration(0)).toBe("less than a second");
    expect(describeDuration(1)).toBe("1 second");
    expect(describeDuration(7300)).toBe("2 hours");
    expect(describeDuration(31_557_600)).toBe("1 year");
    expect(describeDuration(31_557_600 * 4200)).toBe("4 thousand years");
    expect(describeDuration(31_557_600 * 3e6)).toBe("3 million years");
    expect(describeDuration(Infinity)).toBe("more than a billion years");
  });
});

it("needs half of all tries on average", () => {
  expect(secondsToGuess(11, 1024)).toBe(1);
  expect(describeDuration(secondsToGuess(33, FAST_GUESSES))).toBe(
    "less than a second",
  );
});

it("grades random choices by bits", () => {
  expect([20, 40, 52, 78, 104].map(levelFromBits)).toEqual([0, 1, 2, 3, 4]);
});
