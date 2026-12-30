import { describe, expect, it } from "vitest";

import { overtimePay, splitCalifornia, splitWeekly } from "./logic";

describe("splitWeekly", () => {
  it("counts only what is over the limit", () => {
    expect(splitWeekly([9, 9, 9, 9, 9, 0, 0], 40)).toEqual({
      regular: 40,
      overtime: 5,
      double: 0,
    });
    expect(splitWeekly([10, 10, 10, 0, 0, 0, 0], 40).overtime).toBe(0);
    expect(splitWeekly([], 40)).toEqual({ regular: 0, overtime: 0, double: 0 });
  });
});

describe("splitCalifornia", () => {
  it("counts by the day, with double time after twelve hours", () => {
    expect(splitCalifornia([10, 8, 8, 13, 0, 0, 0])).toEqual({
      regular: 32,
      overtime: 6,
      double: 1,
    });
  });

  it("counts a sixth day over 40 hours without counting daily overtime twice", () => {
    expect(splitCalifornia([9, 8, 8, 8, 8, 6, 0])).toEqual({
      regular: 40,
      overtime: 7,
      double: 0,
    });
  });

  it("pays the seventh day in a row at overtime from the first hour", () => {
    expect(splitCalifornia([5, 5, 5, 5, 5, 5, 10])).toEqual({
      regular: 30,
      overtime: 8,
      double: 2,
    });
    // A day off breaks the row.
    expect(splitCalifornia([5, 5, 5, 0, 5, 5, 10])).toEqual({
      regular: 33,
      overtime: 2,
      double: 0,
    });
  });
});

describe("overtimePay", () => {
  it("matches the Labor Department's bonus example", () => {
    // Fact Sheet #56C: $10 an hour, 43 hours, $50 bonus. It rounds on the way to $496.74.
    const pay = overtimePay(splitWeekly([43], 40), 10, 1.5, 50);
    expect(pay.regularRate).toBeCloseTo(11.16, 2);
    expect(pay.total).toBeCloseTo(496.74, 2);
  });

  it("works out the examples on the page", () => {
    const week = [9, 9, 10, 8, 11, 0, 0];
    const federal = overtimePay(splitWeekly(week, 40), 24, 1.5);
    expect(federal).toMatchObject({
      regularPay: 960,
      overtimePay: 252,
      premium: 84,
      total: 1212,
    });
    const california = splitCalifornia([13, 9, 8, 8, 0, 0, 0]);
    expect(california).toEqual({ regular: 32, overtime: 5, double: 1 });
    expect(overtimePay(california, 24, 1.5).total).toBe(996);
    expect(overtimePay(splitWeekly([13, 9, 8, 8], 40), 24, 1.5).total).toBe(
      912,
    );
  });

  it("copes with no hours", () => {
    expect(overtimePay(splitWeekly([], 40), 24, 1.5, 50).total).toBe(50);
  });
});
