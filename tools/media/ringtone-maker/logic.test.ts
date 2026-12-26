import { describe, expect, it } from "vitest";

import { findLoudest } from "./logic";

/** Makes levels of a hundredth of a second each from pairs of seconds and decibels. */
const makeLevels = (...parts: [seconds: number, level: number][]) =>
  Float32Array.from(
    parts.flatMap(([seconds, level]) =>
      Array.from({ length: seconds * 100 }, () => level),
    ),
  );

describe("findLoudest", () => {
  it("finds the loud part of a song", () => {
    const { start, end } = findLoudest(
      makeLevels([60, -20], [30, -10], [60, -20]),
      150,
      30,
    );
    expect(start).toBeGreaterThan(59);
    expect(start).toBeLessThan(61);
    expect(end - start).toBeCloseTo(30);
  });

  it("starts in a gap close by", () => {
    const { start } = findLoudest(
      makeLevels([59, -20], [1, -60], [30, -10], [60, -20]),
      150,
      30,
    );
    // Right before the loud part, not at the start of the gap.
    expect(start).toBeCloseTo(60, 1);
  });

  it("takes all of a short recording, and the start of an even one", () => {
    expect(findLoudest(makeLevels([20, -10]), 20, 30)).toEqual({
      start: 0,
      end: 20,
    });
    expect(findLoudest(makeLevels([90, -10]), 90, 30).start).toBe(0);
  });
});
