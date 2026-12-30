import { describe, expect, it } from "vitest";

import { convertPay } from "./logic";

const FULL_TIME = { hoursPerWeek: 40, daysPerWeek: 5, weeksPerYear: 52 };

describe("convertPay", () => {
  it("turns an hourly rate into every other period", () => {
    const pay = convertPay(28, "hour", FULL_TIME);
    expect(pay.day).toBeCloseTo(224);
    expect(pay.week).toBeCloseTo(1120);
    expect(pay["two-weeks"]).toBeCloseTo(2240);
    expect(pay["half-month"]).toBeCloseTo(2426.67, 2);
    expect(pay.month).toBeCloseTo(4853.33, 2);
    expect(pay.year).toBeCloseTo(58_240);
  });

  it("turns a salary back into an hourly rate", () => {
    expect(convertPay(65_000, "year", FULL_TIME).hour).toBeCloseTo(31.25);
  });

  it("counts unpaid weeks", () => {
    const pay = convertPay(28, "hour", { ...FULL_TIME, weeksPerYear: 50 });
    expect(pay.year).toBeCloseTo(56_000);
  });

  it("adds a raise", () => {
    expect(convertPay(28, "hour", FULL_TIME, 5).year).toBeCloseTo(61_152);
    expect(convertPay(28, "hour", FULL_TIME, 5).hour).toBeCloseTo(29.4);
  });

  it.each([
    [15, 31_200, 2_600],
    [20, 41_600, 3_466.67],
    [25, 52_000, 4_333.33],
    [30, 62_400, 5_200],
    [40, 83_200, 6_933.33],
    [50, 104_000, 8_666.67],
  ])("matches the table on the page for %d an hour", (hourly, year, month) => {
    const pay = convertPay(hourly, "hour", FULL_TIME);
    expect(pay.year).toBeCloseTo(year);
    expect(pay.month).toBeCloseTo(month, 2);
  });

  it("matches the part-time example on the page", () => {
    const part = { hoursPerWeek: 24, daysPerWeek: 3, weeksPerYear: 52 };
    expect(convertPay(28, "hour", part).year).toBeCloseTo(34_944);
  });
});
