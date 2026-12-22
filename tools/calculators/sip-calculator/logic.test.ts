import { describe, expect, it } from "vitest";

import { growSip, inTodaysMoney, sipForGoal } from "./logic";

describe("growSip", () => {
  // The table in the article.
  it.each([
    [5, 412432],
    [10, 1161695],
    [15, 2522880],
    [20, 4995740],
    [25, 9488175],
    [30, 17649569],
  ])("₹5,000 at 12%% for %d years", (years, value) => {
    const answer = growSip(5000, 12, years);
    expect(Math.round(answer.value)).toBe(value);
    expect(answer.invested).toBe(60000 * years);
    expect(answer.rows).toHaveLength(years);
  });

  it("raises the SIP every year", () => {
    const answer = growSip(5000, 12, 20, 10);
    expect(Math.round(answer.value / 1000)).toBe(9944);
    expect(Math.round(answer.invested / 1000)).toBe(3436);
    expect(answer.rows[1].monthly).toBeCloseTo(5500, 8);
  });

  it("copes with no growth", () => {
    expect(growSip(100, 0, 2)).toMatchObject({
      value: 2400,
      invested: 2400,
      gain: 0,
    });
  });
});

describe("planning", () => {
  it("works back from a goal", () => {
    expect(Math.round(sipForGoal(1e7, 12, 15))).toBe(19819);
    const first = sipForGoal(1e7, 12, 15, 10);
    expect(Math.round(first)).toBe(11516);
    expect(growSip(first, 12, 15, 10).value).toBeCloseTo(1e7, 2);
  });

  it("takes out inflation", () => {
    expect(Math.round(inTodaysMoney(4995740, 6, 20) / 1000)).toBe(1558);
  });

  it("backs the note on converting the yearly return", () => {
    expect((1.01 ** 12 - 1) * 100).toBeCloseTo(12.68, 2);
    expect(((1 + 0.114 / 12) ** 12 - 1) * 100).toBeCloseTo(12, 1);
  });
});
