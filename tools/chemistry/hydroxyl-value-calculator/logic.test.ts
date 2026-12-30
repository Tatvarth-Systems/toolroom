import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  equivalentWeight,
  hydroxylPercent,
  hydroxylValue,
  isocyanateParts,
} from "./logic";

describe("hydroxyl value", () => {
  it("adds the acid value to what the titration shows", () => {
    expect(hydroxylValue(40, 20, 0.5, 5)).toBeCloseTo(112.2, 9);
    expect(hydroxylValue(40, 20, 0.5, 5, 1.5)).toBeCloseTo(113.7, 9);
  });

  it("matches published equivalent weights", () => {
    // Polymersiq's index guide, read 2026-12-30.
    expect(equivalentWeight(56)).toBeCloseTo(1001.8, 1);
    expect(equivalentWeight(1260)).toBeCloseTo(44.5, 1);
  });

  it("gives glycerol its own molar mass with three groups", () => {
    const mass = readSubstance("C3H8O3").mass!;
    const value = (3 * 56100) / mass;
    expect(equivalentWeight(value) * 3).toBeCloseTo(mass, 9);
    expect(hydroxylPercent(value)).toBeCloseTo((3 * 17.007 * 100) / mass, 9);
  });

  it("uses the usual factor of 33 for percent", () => {
    expect(330 / hydroxylPercent(330)).toBeCloseTo(33, 1);
  });
});

describe("isocyanate", () => {
  it("matches a published rigid foam", () => {
    // polyurethaneraw.com, read 2026-12-30: 0.8797 equivalents, 119.2 and 131.1 parts, with 4,200.
    const foam = { hydroxyl: 400, water: 1.5, nco: 31 };
    const { equivalents, parts } = isocyanateParts({ ...foam, index: 110 });
    expect(equivalents).toBeCloseTo(0.8797, 4);
    expect(Math.abs(parts - 131.1)).toBeLessThan(0.1);
    expect(
      Math.abs(isocyanateParts({ ...foam, index: 100 }).parts - 119.2),
    ).toBeLessThan(0.1);
  });

  it("counts acid groups as well", () => {
    const { equivalents } = isocyanateParts({
      hydroxyl: 100,
      acid: 12.2,
      nco: 31,
      index: 100,
    });
    expect(equivalents).toBeCloseTo(0.2, 9);
  });
});
