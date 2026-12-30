import { describe, expect, it } from "vitest";

import {
  byTitration,
  CALCIUM_FACTOR,
  classOf,
  HARDNESS_UNITS,
  MAGNESIUM_FACTOR,
  splitHardness,
  toCarbonate,
} from "./logic";

describe("water hardness", () => {
  it("has the factors of IS 3025 (Part 21): 2.497 and 4.116", () => {
    expect(CALCIUM_FACTOR).toBeCloseTo(2.497, 3);
    // The standard uses an older weight of magnesium.
    expect(Math.abs(MAGNESIUM_FACTOR - 4.116)).toBeLessThan(0.003);
  });

  it("counts 1 mL of 0.01 M EDTA as 1 mg of calcium carbonate", () => {
    expect(byTitration(1, 0.01, 1000)).toBeCloseTo(1, 2);
    expect(byTitration(12.5, 0.01, 50)).toBeCloseTo(250.2, 1);
  });

  it("converts between the published degrees", () => {
    expect(toCarbonate(1, "dh")).toBeCloseTo(17.85, 2);
    expect(toCarbonate(1, "gpg")).toBeCloseTo(17.12, 2);
    expect(toCarbonate(1, "e")).toBeCloseTo(14.25, 2);
    expect(toCarbonate(1, "mmol")).toBeCloseTo(100.1, 1);
    // A German degree is 10 mg of calcium oxide in a litre, a US grain 64.79891 mg in 3.785411784 L.
    expect((10 * 100.086) / 56.077).toBeCloseTo(17.848, 3);
    expect(64.79891 / 3.785411784).toBeCloseTo(17.118, 3);
    expect(HARDNESS_UNITS).toHaveLength(6);
  });

  it("names the class at its borders", () => {
    expect([60, 60.1, 120, 180, 180.1].map(classOf)).toEqual([
      "Soft",
      "Moderately hard",
      "Moderately hard",
      "Hard",
      "Very hard",
    ]);
  });

  it("splits off the carbonate hardness by alkalinity", () => {
    expect(splitHardness(300, 200)).toEqual({ carbonate: 200, other: 100 });
    expect(splitHardness(150, 200)).toEqual({ carbonate: 150, other: 0 });
  });
});
