import { describe, expect, it } from "vitest";

import { futureCost, realReturn, todaysWorth, yearsToDouble } from "./logic";

describe("futureCost", () => {
  // The table in the article.
  it.each([
    [5, [121665, 133823, 146933]],
    [10, [148024, 179085, 215892]],
    [15, [180094, 239656, 317217]],
    [20, [219112, 320714, 466096]],
    [30, [324340, 574349, 1006266]],
  ])("after %d years", (years, costs) =>
    expect(
      [4, 6, 8].map((rate) => Math.round(futureCost(100000, rate, years))),
    ).toEqual(costs),
  );
});

describe("the other questions", () => {
  it("values future money today", () => {
    expect(Math.round(todaysWorth(1e7, 6, 20))).toBe(3118047);
    expect(Math.round(todaysWorth(1e7, 6, 30))).toBe(1741101);
  });

  it("takes inflation out of a return", () => {
    expect(realReturn(7, 6)).toBeCloseTo(0.94, 2);
    expect(realReturn(12, 6)).toBeCloseTo(5.66, 2);
    expect(realReturn(3, 6)).toBeCloseTo(-2.83, 2);
  });

  it("finds doubling times", () => {
    expect(
      [4, 6, 8].map((rate) => Number(yearsToDouble(rate).toFixed(1))),
    ).toEqual([17.7, 11.9, 9]);
  });
});
