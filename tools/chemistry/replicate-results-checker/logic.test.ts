import { describe, expect, it } from "vitest";

import {
  confidenceOf,
  criticalRange,
  dixon,
  grubbs,
  grubbsLimit,
  medianOf,
} from "./logic";

describe("critical range", () => {
  it("matches the gold assay in ISO 5725-6, 5.2.4", () => {
    const gold = [11.0, 11.0, 10.8, 10.5];
    const limit = criticalRange(4, 0.12)!;
    expect(limit).toBeCloseTo(0.43, 2);
    expect(Math.max(...gold) - Math.min(...gold)).toBeGreaterThan(limit);
    expect(medianOf(gold)).toBeCloseTo(10.9, 12);
  });

  it("ends with the table", () => {
    expect(criticalRange(2, 1)).toBe(2.8);
    expect(criticalRange(20, 1)).toBe(5);
    expect(criticalRange(21, 1)).toBeUndefined();
  });
});

describe("Grubbs", () => {
  // NIST/SEMATECH e-Handbook 1.3.5.17.1, uranium isotope data of Tietjen and Moore.
  const uranium = [
    199.31, 199.53, 200.19, 200.82, 201.92, 201.95, 202.18, 245.57,
  ];

  it("matches the NIST example", () => {
    const test = grubbs(uranium)!;
    // 2.46876, which NIST prints as 2.4687.
    expect(test.score).toBeCloseTo(2.4687, 3);
    expect(test.suspect).toBe(245.57);
    expect(test.isOutlier).toBe(true);
    // NIST tests one side only in this example.
    expect(grubbsLimit(8, 0.05 / 8)).toBeCloseTo(2.032, 3);
  });

  it("needs three results that differ", () => {
    expect(grubbs([1, 2])).toBeUndefined();
    expect(grubbs([5, 5, 5])).toBeUndefined();
  });
});

describe("Dixon", () => {
  it("matches the worked example with 0.167 in ten results", () => {
    // Wikipedia, Dixon's Q test: Q = 0.455, below 0.466 at 95 %.
    const test = dixon([
      0.189, 0.167, 0.187, 0.183, 0.186, 0.182, 0.181, 0.184, 0.181, 0.177,
    ])!;
    expect(test.suspect).toBe(0.167);
    expect(test.score).toBeCloseTo(0.455, 3);
    expect(test.isOutlier).toBe(false);
  });
});

describe("confidenceOf", () => {
  it("uses Student's t", () => {
    expect(confidenceOf(0.1, 3)).toBeCloseTo((4.303 * 0.1) / Math.sqrt(3), 4);
  });
});
