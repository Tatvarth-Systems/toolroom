import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import { BUFFERS, phAt, phOf, pkAt, planBuffer, stateAt } from "./logic";

/** Finds a buffer by its id. */
const buffer = (id: string) => BUFFERS.find(({ value }) => value === id)!;

/** Lists pH against the mL of the more basic salt in 100 mL of mixed solutions of equal strength. */
type Table = readonly (readonly [ph: number, basic: number])[];

/** Finds the largest distance in pH between a published table and the calculated pH. */
const largestGap = (
  id: string,
  table: Table,
  molar: number,
  celsius: number,
): number => {
  const [acid, base] = buffer(id).recipes[0].parts;
  return Math.max(
    ...table.map(([ph, basic]) => {
      const share = basic / 100;
      const alkali = molar * (share * base.alkali + (1 - share) * acid.alkali);
      return Math.abs(phOf(buffer(id), alkali, molar, celsius) - ph);
    }),
  );
};

/**
 * Tables from Sigma-Aldrich's Buffer Reference Center, which cites Dawson, "Data for Biochemical
 * Research". Read on 2026-12-30 from an archived copy of the page. Gomori's older citrate table
 * (Methods in Enzymology 1, 1955) differs from both this one and the calculation by about 0.2.
 */
const CITRATE: Table = [
  [3, 18],
  [3.4, 27],
  [4, 41],
  [4.4, 50.5],
  [5, 65],
  [5.4, 74.5],
  [6, 88.5],
  [6.2, 92],
];
const ACETATE: Table = [
  [3.8, 12],
  [4.2, 26.5],
  [4.6, 49],
  [5, 70],
  [5.4, 86],
];
const PHOSPHATE: Table = [
  [5.8, 8],
  [6.2, 18.5],
  [6.6, 37.5],
  [7, 61],
  [7.4, 81],
  [7.8, 91.5],
  [8, 94.7],
];

describe("planBuffer", () => {
  it("agrees with published tables within a tenth of a pH unit", () => {
    expect(largestGap("citrate", CITRATE, 0.1, 25)).toBeLessThan(0.1);
    expect(largestGap("acetate", ACETATE, 0.2, 18)).toBeLessThan(0.1);
    expect(largestGap("phosphate", PHOSPHATE, 0.1, 25)).toBeLessThan(0.1);
  });

  it("agrees with the published grams for 50 mM Tris", () => {
    // Tris hydrochloride and Tris base in g/L for pH 7.2, 8.0 and 9.0 at 25 °C.
    for (const [ph, salt, base] of [
      [7.2, 7.02, 0.67],
      [8, 4.44, 2.65],
      [9, 0.76, 5.47],
    ]) {
      const tris = buffer("tris");
      const { amounts } = planBuffer(tris, tris.recipes[1], ph, 0.05, 25)!;
      expect(Math.abs(amounts[0] * 157.6 - salt), `${ph}`).toBeLessThan(0.35);
      expect(Math.abs(amounts[1] * 121.14 - base), `${ph}`).toBeLessThan(0.3);
    }
  });

  it("gives about 40 mL of 1 M HCl for a litre of 50 mM Tris at pH 7.4", () => {
    const tris = buffer("tris");
    const plan = planBuffer(tris, tris.recipes[0], 7.4, 0.05, 25)!;
    expect(plan.amounts[1]).toBeCloseTo(0.05, 9);
    expect(plan.amounts[0]).toBeGreaterThan(0.038);
    expect(plan.amounts[0]).toBeLessThan(0.044);
  });

  it("refuses a pH that the salts can't reach", () => {
    const phosphate = buffer("phosphate");
    expect(
      planBuffer(phosphate, phosphate.recipes[0], 3, 0.1, 25),
    ).toBeUndefined();
  });

  it("reaches both ends of every range with every recipe", () => {
    for (const system of BUFFERS)
      for (const recipe of system.recipes)
        for (const ph of system.range)
          expect(
            planBuffer(system, recipe, ph, 0.05, 25),
            `${system.value} ${recipe.value} ${ph}`,
          ).toBeDefined();
  });

  it("uses formulas that can be weighed", () => {
    for (const { recipes } of BUFFERS)
      for (const { parts } of recipes)
        for (const { formula } of parts)
          expect(readSubstance(formula).mass, formula).toBeGreaterThan(0);
  });
});

describe("temperature", () => {
  it("moves Tris by almost 0.03 per degree and phosphate hardly at all", () => {
    const [tris] = buffer("tris").steps;
    expect(pkAt(tris, 25)).toBeCloseTo(8.072, 9);
    expect((pkAt(tris, 26) - pkAt(tris, 24)) / 2).toBeCloseTo(-0.028, 3);
    const phosphate = buffer("phosphate").steps[1];
    expect(Math.abs(pkAt(phosphate, 26) - pkAt(phosphate, 25))).toBeLessThan(
      0.004,
    );
  });

  it("tells the pH of a cold Tris buffer", () => {
    expect(phAt(buffer("tris"), 7.4, 0.05, 25, 25)).toBeCloseTo(7.4, 6);
    // Published: 7.4 at 25 °C reads 7.97 at 5 °C and 7.12 at 37 °C; 8.0 reads 8.58 and 7.71.
    for (const [ph, cold, warm] of [
      [7.4, 7.97, 7.12],
      [8, 8.58, 7.71],
    ]) {
      expect(
        Math.abs(phAt(buffer("tris"), ph, 0.05, 25, 5) - cold),
      ).toBeLessThan(0.08);
      expect(
        Math.abs(phAt(buffer("tris"), ph, 0.05, 25, 37) - warm),
      ).toBeLessThan(0.08);
    }
  });
});

it("doesn't let the pKa of strong phosphate climb above that of a thin one", () => {
  const phosphate = BUFFERS.find(({ value }) => value === "phosphate")!;
  const pkOf = (molar: number) => stateAt(phosphate, 7.4, molar, 25).pks[1];
  expect(pkOf(0.5)).toBeLessThan(pkOf(0.1));
  expect(pkOf(2)).toBeLessThan(pkOf(0.1));
});
