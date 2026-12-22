import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { clockTime, SPEED_UNITS, speedExtras } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(SPEED_UNITS, from), unitById(SPEED_UNITS, to));

describe("speed-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [100, "kmh", "mph", 62.1371],
    [60, "mph", "kmh", 96.5606],
    [72, "kmh", "ms", 20],
    [64, "kn", "kmh", 118.528],
    [1, "kn", "mph", 1.15078],
    [120, "kmh", "mph", 74.5645],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(SPEED_UNITS.map((u) => u.id)).size).toBe(SPEED_UNITS.length);
    expect(new Set(SPEED_UNITS.map((u) => u.symbol)).size).toBe(
      SPEED_UNITS.length,
    );
  });
});

describe("pace and travel time", () => {
  it("writes clock times", () => {
    expect(clockTime(360)).toBe("6:00");
    expect(clockTime(359.7)).toBe("6:00");
    expect(clockTime(3930)).toBe("1:05:30");
  });

  it("gives pace and time for 100 km", () => {
    expect(speedExtras(10 / 3.6).map((item) => item.value)).toEqual([
      "6:00 min/km",
      "9:39 min/mile",
      "10 h",
    ]);
    expect(speedExtras(60 / 3.6)[2].value).toBe("1 h 40 min");
    expect(speedExtras(0)).toEqual([]);
  });

  it("reads typed units", () => {
    expect(
      readMeasure("60 mph", SPEED_UNITS, SPEED_UNITS[0]).measure?.unit.id,
    ).toBe("mph");
    expect(
      readMeasure("80 kmph", SPEED_UNITS, SPEED_UNITS[0]).measure?.unit.id,
    ).toBe("kmh");
  });
});
