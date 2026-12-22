import { describe, expect, it } from "vitest";

import { cagr, investmentReturn, valueAfter, yearsToReach } from "./logic";

describe("cagr", () => {
  // Includes the table in the article.
  it.each([
    [100000, 250000, 7, 13.99],
    [100, 75, 2, -13.4],
    [1, 2, 5, 14.87],
    [1, 2, 10, 7.18],
    [1, 3, 5, 24.57],
    [1, 3, 10, 11.61],
    [1, 5, 5, 37.97],
    [1, 5, 10, 17.46],
    [1, 10, 5, 58.49],
    [1, 10, 10, 25.89],
    [100, 0, 3, -100],
  ])("%d to %d in %d years", (start, end, years, percent) =>
    expect(cagr(start, end, years)).toBeCloseTo(percent, 1),
  );
});

describe("investmentReturn", () => {
  it("counts costs and income", () => {
    expect(investmentReturn(4000000, 6500000, 6).yearly).toBeCloseTo(8.43, 2);
    const flat = investmentReturn(4000000, 6500000, 6, 900000, 350000);
    expect(flat).toMatchObject({
      putIn: 4350000,
      gotBack: 7400000,
      gain: 3050000,
    });
    expect(flat.yearly).toBeCloseTo(9.26, 2);
  });
});

describe("looking ahead", () => {
  it("projects values and times", () => {
    expect(valueAfter(100000, 12, 10)).toBeCloseTo(310584.82, 2);
    expect(Math.round(valueAfter(100000, 150 / 7, 7) / 1000)).toBe(389);
    expect(yearsToReach(100000, 1000000, 12)).toBeCloseTo(20.3, 1);
    expect(yearsToReach(100, 50, -10)).toBeCloseTo(6.58, 2);
  });

  it("knows when a target is out of reach", () => {
    expect(yearsToReach(100, 200, 0)).toBeUndefined();
    expect(yearsToReach(100, 200, -5)).toBeUndefined();
    expect(yearsToReach(200, 100, 5)).toBeUndefined();
    expect(yearsToReach(100, 100, 5)).toBe(0);
  });

  it("backs the warning about short periods", () => {
    expect(cagr(100, 105, 1 / 12)).toBeCloseTo(79.6, 1);
  });
});
