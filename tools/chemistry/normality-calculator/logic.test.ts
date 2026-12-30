import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import { equivalentWeight, massForNormality, REACTIONS } from "./logic";

/** Gives the grams for 1 L of a normality of a listed substance. */
const grams = (id: string, normality: number): number => {
  const { formula, factor } = REACTIONS.find(({ value }) => value === id)!;
  return massForNormality(normality, 1, readSubstance(formula).mass!, factor);
};

describe("massForNormality", () => {
  // Weights that lab manuals give for one litre of 0.1 N solution.
  it.each([
    ["kmno4", 3.161],
    ["k2cr2o7", 4.903],
    ["oxalic", 6.303],
    ["na2co3", 5.3],
    ["thiosulfate", 24.82],
    ["khp", 20.42],
    ["fas", 39.21],
    ["agno3", 16.99],
    ["naoh", 4.0],
  ])("weighs the known amount of %s", (id, expected) => {
    expect(Math.abs(grams(id, 0.1) - expected)).toBeLessThan(0.01);
  });

  it("corrects for purity", () => {
    expect(massForNormality(1, 1, 40, 1, 98)).toBeCloseTo(40.816, 3);
  });

  it("splits the molar mass", () => {
    expect(equivalentWeight(98, 2)).toBe(49);
  });

  it("lists every reaction once with a readable formula", () => {
    expect(new Set(REACTIONS.map(({ value }) => value)).size).toBe(
      REACTIONS.length,
    );
    for (const { formula } of REACTIONS)
      expect(readSubstance(formula).mass, formula).toBeGreaterThan(0);
  });
});
