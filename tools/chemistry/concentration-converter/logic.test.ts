import { describe, expect, it } from "vitest";

import { CONCENTRATION_UNITS, convertAll, type Solution } from "./logic";

/** Converts a figure and gives one of the results. */
const to = (value: number, from: string, unit: string, solution: Solution) =>
  convertAll(value, from, solution)?.find((entry) => entry.unit.value === unit)
    ?.value;

const HCL: Solution = { mass: 36.458, density: 1.18, equivalents: 1 };
const CALCIUM_CARBONATE: Solution = {
  mass: 100.086,
  density: 1,
  equivalents: 2,
};

describe("convertAll", () => {
  it("turns 36% hydrochloric acid into 11.6 M", () => {
    expect(to(36, "ww", "M", HCL)).toBeCloseTo(11.65, 2);
    expect(to(36, "ww", "gL", HCL)).toBeCloseTo(424.8, 6);
    // 36 g in 64 g of water.
    expect(to(36, "ww", "molal", HCL)).toBeCloseTo(15.43, 2);
    expect(to(36, "ww", "fraction", HCL)).toBeCloseTo(0.2175, 3);
  });

  it("treats ppm and mg/L as equal only at a density of 1", () => {
    expect(to(100, "ppm", "mgL", CALCIUM_CARBONATE)).toBeCloseTo(100, 9);
    expect(to(100, "ppm", "mgL", HCL)).toBeCloseTo(118, 9);
    expect(to(100, "mgL", "meq", CALCIUM_CARBONATE)).toBeCloseTo(1.998, 3);
  });

  it("reads back every unit", () => {
    for (const { value } of CONCENTRATION_UNITS)
      expect(to(0.02, value, value, HCL), value).toBeCloseTo(0.02, 9);
  });

  it("refuses more substance than solution", () => {
    expect(convertAll(101, "ww", HCL)).toBeUndefined();
    expect(convertAll(40, "M", HCL)).toBeUndefined();
  });
});
