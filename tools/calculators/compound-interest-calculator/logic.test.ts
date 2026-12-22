import { describe, expect, it } from "vitest";

import { growSavings, growth } from "./logic";

describe("growSavings", () => {
  // The table in the article.
  it.each([
    [0, 180000],
    [1, 215892],
    [2, 219112],
    [4, 220804],
    [12, 221964],
    [365, 222535],
  ])("adds interest %d times a year", (perYear, balance) => {
    expect(Math.round(growSavings(100000, 8, 120, perYear).balance)).toBe(
      balance,
    );
  });

  it("matches the longer examples", () => {
    expect(Math.round(growSavings(100000, 8, 240, 1).balance)).toBe(466096);
    expect(Math.round(growSavings(100000, 8, 360, 1).balance)).toBe(1006266);
    expect(Math.round(growSavings(100000, 8, 240, 0).balance)).toBe(260000);
    expect(Math.round(growSavings(100000, 8, 360, 0).balance)).toBe(340000);
  });

  it("adds money at the end of each month", () => {
    const { balance, paidIn } = growSavings(0, 12, 12, 12, 100);
    expect(paidIn).toBe(1200);
    expect(balance).toBeCloseTo((100 * (1.01 ** 12 - 1)) / 0.01, 8);
    expect(growSavings(0, 0, 24, 1, 100).balance).toBe(2400);
  });

  it("lists each year and a part year at the end", () => {
    const { rows } = growSavings(1000, 5, 30, 1);
    expect(rows.map(({ years }) => years)).toEqual([1, 2, 2.5]);
    expect(rows[1].balance).toBeCloseTo(1102.5, 8);
  });

  it("gives the effective rates quoted", () => {
    expect((growth(8, 12, 1) - 1) * 100).toBeCloseTo(8.3, 2);
    expect((growth(42, 12, 1) - 1) * 100).toBeCloseTo(51.1, 1);
  });
});
