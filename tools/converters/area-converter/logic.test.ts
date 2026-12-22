import { describe, expect, it } from "vitest";

import { convert, unitById } from "../_kit/units";
import { AREA_UNITS, readArea } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(AREA_UNITS, from), unitById(AREA_UNITS, to));

describe("area-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1200, "ft2", "m2", 111.484],
    [1, "m2", "ft2", 10.7639],
    [200, "yd2", "ft2", 1800],
    [1500, "ft2", "yd2", 166.667],
    [1, "ac", "ft2", 43560],
    [1, "ha", "ac", 2.47105],
    [120, "ft2", "m2", 11.1484],
    [1, "mi2", "ac", 640],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(AREA_UNITS.map((u) => u.id)).size).toBe(AREA_UNITS.length);
    expect(new Set(AREA_UNITS.map((u) => u.symbol)).size).toBe(
      AREA_UNITS.length,
    );
  });
});

describe("readArea", () => {
  const feet = unitById(AREA_UNITS, "ft2");

  it.each(["12 x 10", "12x10", "12 × 10", "12*10"])("multiplies %s", (text) =>
    expect(readArea(text, AREA_UNITS, feet).measure).toEqual({
      value: 120,
      unit: feet,
      typed: false,
    }),
  );

  it("still reads one area, with or without its unit", () => {
    expect(readArea("250", AREA_UNITS, feet).measure?.value).toBe(250);
    expect(readArea("200 gaj", AREA_UNITS, feet).measure?.unit.id).toBe("yd2");
    expect(readArea("50 m2", AREA_UNITS, feet).measure?.unit.id).toBe("m2");
    expect(readArea("50 sq ft", AREA_UNITS, feet).measure?.unit.id).toBe("ft2");
  });

  it("explains unusable sides", () => {
    expect(readArea("12 x", AREA_UNITS, feet).error).toMatch(/both sides/);
    expect(readArea("-3 x -4", AREA_UNITS, feet).error).toMatch(/negative/);
  });
});
