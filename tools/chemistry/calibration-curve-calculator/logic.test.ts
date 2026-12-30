import { describe, expect, it } from "vitest";

import {
  concentrationAt,
  errorAt,
  fitLine,
  limitsOf,
  readPoints,
  type Point,
} from "./logic";

/** Turns pairs of numbers into points. */
const points = (pairs: readonly (readonly [number, number])[]): Point[] =>
  pairs.map(([x, y]) => ({ x, y }));

/** NIST's reference dataset "Norris", https://www.itl.nist.gov/div898/strd/lls/data/Norris.shtml. */
const NORRIS = points([
  [0.2, 0.1],
  [337.4, 338.8],
  [118.2, 118.1],
  [884.6, 888.0],
  [10.1, 9.2],
  [226.5, 228.1],
  [666.3, 668.5],
  [996.3, 998.5],
  [448.6, 449.1],
  [777.0, 778.9],
  [558.2, 559.2],
  [0.4, 0.3],
  [0.6, 0.1],
  [775.5, 778.1],
  [666.9, 668.8],
  [338.0, 339.3],
  [447.5, 448.9],
  [11.6, 10.8],
  [556.0, 557.7],
  [228.1, 228.3],
  [995.8, 998.0],
  [887.6, 888.8],
  [120.2, 119.6],
  [0.3, 0.3],
  [0.3, 0.6],
  [556.8, 557.6],
  [339.1, 339.3],
  [887.2, 888.0],
  [999.0, 998.5],
  [779.0, 778.9],
  [11.1, 10.2],
  [118.3, 117.6],
  [229.2, 228.9],
  [669.1, 668.4],
  [448.9, 449.2],
  [0.5, 0.2],
]);

/** Fluorescein standards from Miller and Miller, "Statistics and Chemometrics for Analytical Chemistry". */
const FLUORESCEIN = points([
  [0, 2.1],
  [2, 5],
  [4, 9],
  [6, 12.6],
  [8, 17.3],
  [10, 21],
  [12, 24.7],
]);

describe("fitLine", () => {
  it("matches NIST's certified values for Norris", () => {
    const line = fitLine(NORRIS).line!;
    expect(line.intercept).toBeCloseTo(-0.262323073774029, 9);
    expect(line.slope).toBeCloseTo(1.00211681802045, 11);
    expect(line.residual).toBeCloseTo(0.884796396144373, 9);
    expect(line.slopeError).toBeCloseTo(0.000429796848199937, 11);
    expect(line.interceptError).toBeCloseTo(0.232818234301152, 9);
    expect(line.r2).toBeCloseTo(0.999993745883712, 11);
  });

  it("matches NIST's certified values for a line through zero", () => {
    const line = fitLine(
      points(Array.from({ length: 11 }, (_, i) => [60 + i, 130 + i] as const)),
      true,
    ).line!;
    expect(line.slope).toBeCloseTo(2.07438016528926, 11);
    expect(line.residual).toBeCloseTo(3.56753034006338, 9);
    expect(line.slopeError).toBeCloseTo(0.0165289256198347, 11);
    expect(line.r2).toBeCloseTo(0.999365492298663, 11);
  });

  it("matches the textbook for fluorescein", () => {
    const line = fitLine(FLUORESCEIN).line!;
    expect(line.slope).toBeCloseTo(1.9304, 4);
    expect(line.intercept).toBeCloseTo(1.5179, 4);
    // The book rounds on the way, so its last digit differs by one.
    expect(line.residual).toBeCloseTo(0.4329, 3);
    expect(line.slopeError).toBeCloseTo(0.0409, 4);
    expect(concentrationAt(line, 2.9)).toBeCloseTo(0.72, 2);
    expect(errorAt(line, 2.9)).toBeCloseTo(0.26, 2);
  });

  it("gives the exact line whatever the weights when the points lie on it", () => {
    const exact = points([1, 2, 5, 10].map((x) => [x, 3 * x + 1] as const));
    for (const weighting of ["none", "x", "x2"] as const) {
      const line = fitLine(exact, false, weighting).line!;
      expect(line.slope).toBeCloseTo(3, 9);
      expect(line.intercept).toBeCloseTo(1, 9);
    }
  });

  it("lets low standards count more with weights", () => {
    const bent = points([
      [1, 1],
      [2, 2],
      [100, 150],
      [200, 200],
    ]);
    const plain = fitLine(bent).line!;
    const weighted = fitLine(bent, false, "x2").line!;
    expect(Math.abs(concentrationAt(weighted, 1) - 1)).toBeLessThan(
      Math.abs(concentrationAt(plain, 1) - 1),
    );
  });

  it("says why a line can't be drawn", () => {
    expect(fitLine(FLUORESCEIN.slice(0, 2)).problem).toBe("few");
    expect(fitLine(FLUORESCEIN, false, "x").problem).toBe("zero");
    expect(
      fitLine(
        points([
          [1, 2],
          [1, 3],
          [1, 4],
        ]),
      ).problem,
    ).toBe("same");
    expect(
      fitLine(
        points([
          [1, 2],
          [2, 2],
          [3, 2],
        ]),
      ).problem,
    ).toBe("flat");
  });
});

describe("limitsOf", () => {
  it("uses 3.3 and 10 times the residual deviation over the slope", () => {
    const limits = limitsOf(fitLine(FLUORESCEIN).line!)!;
    expect(limits.detection).toBeCloseTo((3.3 * 0.4329) / 1.9304, 3);
    expect(limits.quantitation / limits.detection).toBeCloseTo(10 / 3.3, 9);
  });
});

describe("readPoints", () => {
  it("reads tabs, commas and spaces, and skips a heading", () => {
    expect(readPoints("mg/L\tArea\n0\t2\n1, 5\n\n2 8.5").points).toEqual(
      points([
        [0, 2],
        [1, 5],
        [2, 8.5],
      ]),
    );
  });

  it("reports lines without exactly two numbers", () => {
    expect(readPoints("1 2\n3\n4 5 6\n7 x").wrong).toEqual([2, 3, 4]);
  });
});
