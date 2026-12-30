import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { LENGTH_UNITS, lengthExtras, tapeInches } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(LENGTH_UNITS, from), unitById(LENGTH_UNITS, to));

describe("length-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "in", "cm", 2.54],
    [50, "mi", "km", 80.4672],
    [1, "nmi", "km", 1.852],
    [1, "m", "ft", 3.28084],
    [68, "in", "cm", 172.72],
    [1, "yd", "cm", 91.44],
    [5.8, "ft", "in", 69.6],
    [0.0625, "in", "mm", 1.5875],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(LENGTH_UNITS.map((u) => u.id)).size).toBe(
      LENGTH_UNITS.length,
    );
    expect(new Set(LENGTH_UNITS.map((u) => u.symbol)).size).toBe(
      LENGTH_UNITS.length,
    );
  });
});

describe("lengthExtras", () => {
  it("writes feet, inches and tape fractions", () => {
    expect(lengthExtras(1.7272).map((item) => item.value)).toEqual([
      "5 ft 8 in",
      "68 in",
    ]);
    expect(tapeInches(0.7)).toBe("27 9/16 in");
    expect(tapeInches(0.0127)).toBe("1/2 in");
    expect(tapeInches(0)).toBe("0 in");
  });

  it("stays out of the way for tiny and huge lengths", () => {
    expect(lengthExtras(1e-6)).toEqual([]);
    expect(lengthExtras(5000)).toEqual([]);
  });
});

it.each([["1 μm", "um"]])("reads the unit in %s", (text, id) =>
  expect(
    readMeasure(text, LENGTH_UNITS, LENGTH_UNITS[0]).measure?.unit.id,
  ).toBe(id),
);
