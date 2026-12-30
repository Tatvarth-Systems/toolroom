import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  ASSAYS,
  gramsFound,
  netVolume,
  STANDARDS,
  titrantNormality,
} from "./logic";

/** Gives the molar mass of a formula. */
const mass = (formula: string): number => readSubstance(formula).mass!;

describe("published examples (OpenStax Chemistry 2e, section 4.5)", () => {
  it("finds the strength of hydrochloric acid", () => {
    // 50.00 mL of acid took 35.23 mL of 0.250 M NaOH: 0.176 M.
    const grams = gramsFound(35.23, 0.25, mass("HCl"), 1);
    expect(grams / mass("HCl") / 0.05).toBeCloseTo(0.176, 3);
  });

  it("finds oxalic acid with permanganate", () => {
    // 20.00 mL took 23.24 mL of 0.09113 M KMnO4. Exactly 0.26473 M; the book rounds on
    // the way and prints 0.2648.
    const oxalic = ASSAYS.find(({ value }) => value === "oxalic")!;
    const grams = gramsFound(
      23.24,
      0.09113 * oxalic.titrantFactor,
      mass(oxalic.formula),
      oxalic.factor,
    );
    expect(grams / mass(oxalic.formula) / 0.02).toBeCloseTo(0.2648, 3);
  });
});

describe("gramsFound", () => {
  it("knows the usual equivalents of 1 mL of 0.1 N", () => {
    // 1 mL of 0.1 N acid equals 4.000 mg NaOH and 5.300 mg Na2CO3; silver nitrate 3.545 mg chloride.
    expect(gramsFound(1, 0.1, mass("NaOH"), 1) * 1000).toBeCloseTo(4, 2);
    expect(gramsFound(1, 0.1, mass("Na2CO3"), 2) * 1000).toBeCloseTo(5.3, 2);
    expect(gramsFound(1, 0.1, mass("Cl"), 1) * 1000).toBeCloseTo(3.545, 2);
  });

  it("counts the part of the flask that was titrated", () => {
    expect(gramsFound(10, 0.1, 40, 1, 10)).toBeCloseTo(0.4, 9);
  });
});

describe("netVolume", () => {
  it("subtracts the blank, or the sample in a back titration", () => {
    expect(netVolume(25.1, 0.1, false)).toBeCloseTo(25, 9);
    expect(netVolume(12, 25, true)).toBe(13);
  });
});

describe("titrantNormality", () => {
  it("standardises caustic soda with KHP", () => {
    // 0.5105 g of KHP against 25.00 mL is 0.1 N.
    expect(titrantNormality(0.5105, 25, mass("KHP"), 1)).toBeCloseTo(0.1, 4);
  });

  it("is the reverse of an assay", () => {
    const normality = titrantNormality(0.2, 30, 105.99, 2, 99.9);
    expect(gramsFound(30, normality, 105.99, 2)).toBeCloseTo(0.1998, 9);
  });
});

describe("lists", () => {
  it("hold formulas that can be read, each once", () => {
    for (const list of [ASSAYS, STANDARDS]) {
      expect(new Set(list.map(({ value }) => value)).size).toBe(list.length);
      for (const { formula } of list)
        expect(readSubstance(formula).mass, formula).toBeGreaterThan(0);
    }
  });
});
