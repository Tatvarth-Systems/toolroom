import { describe, expect, it } from "vitest";

import { combine, reportOf, standardOf, type Source } from "./logic";

/** Makes a source with a standard deviation. */
const source = (name: string, value: number, uncertainty: number): Source => ({
  name,
  value,
  uncertainty,
  kind: "deviation",
  isPercent: false,
});

describe("Eurachem QUAM:2012 example A1, cadmium standard", () => {
  const budget = combine(
    1002.69972,
    [
      source("Purity", 0.9999, 0.000058),
      source("Mass", 100.28, 0.05),
      source("Volume", 100, 0.07),
    ],
    "product",
    2,
  )!;

  it("matches table A1.3", () => {
    const [purity, mass, volume] = budget.parts;
    expect(purity.contribution).toBeCloseTo(0.05816, 4);
    expect(mass.contribution).toBeCloseTo(0.49995, 4);
    // The guide steps the volume by its uncertainty and gets 0.7014; the slope itself gives 0.7019.
    expect(volume.contribution).toBeCloseTo(0.7014, 2);
    expect(budget.combined).toBeCloseTo(Math.sqrt(0.74529), 2);
  });

  it("reports ± 1.7 mg/L, which the guide gives as 1.8 after rounding 0.86 to 0.9", () => {
    expect(reportOf(1002.69972, budget.expanded)).toEqual({
      result: 1002.7,
      expanded: 1.7,
      decimals: 1,
    });
  });
});

describe("standardOf", () => {
  it("uses the divisors of the guide", () => {
    // Example A1: purity ±0.0001 and the temperature effect ±0.084 mL, both rectangular.
    expect(
      standardOf({ uncertainty: 0.0001, kind: "rectangular" }),
    ).toBeCloseTo(0.000058, 6);
    expect(standardOf({ uncertainty: 0.084, kind: "rectangular" })).toBeCloseTo(
      0.0485,
      4,
    );
    expect(standardOf({ uncertainty: 0.03, kind: "triangular" })).toBeCloseTo(
      0.012,
      3,
    );
    expect(standardOf({ uncertainty: 1, kind: "expanded" })).toBe(0.5);
    expect(
      standardOf({ uncertainty: 0.3, kind: "deviation", repeats: 9 }),
    ).toBeCloseTo(0.1, 12);
  });
});

describe("combine", () => {
  it("adds absolute uncertainties of a sum", () => {
    const budget = combine(
      10,
      [source("Full", 12, 0.3), source("Empty", 2, 0.4)],
      "sum",
      2,
    )!;
    expect(budget.combined).toBeCloseTo(0.5, 12);
    expect(budget.parts[1].share).toBeCloseTo(64, 9);
  });

  it("takes percentages, and asks for a value where one is needed", () => {
    const percent: Source = {
      name: "Recovery",
      uncertainty: 3,
      kind: "deviation",
      isPercent: true,
    };
    expect(combine(50, [percent], "product", 2)!.expanded).toBeCloseTo(3, 12);
    expect(combine(50, [percent], "sum", 2)).toBeUndefined();
  });
});

describe("reportOf", () => {
  it("rounds the result to match", () => {
    expect(reportOf(12.3456, 0.0996)).toEqual({
      result: 12.35,
      expanded: 0.1,
      decimals: 2,
    });
    expect(reportOf(15234, 312)).toMatchObject({ expanded: 310, decimals: 0 });
  });
});
