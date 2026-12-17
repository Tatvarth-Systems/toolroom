import { describe, expect, it } from "vitest";

import { calculateRate, type RateInput } from "./logic";

const example: RateInput = {
  takeHome: 80_000,
  yearlyCosts: 120_000,
  taxRate: 10,
  cushion: 10,
  weeksOff: 6,
  daysPerWeek: 5,
  hoursPerDay: 5,
};

describe("calculateRate", () => {
  it("works back from take-home pay (the example on the page)", () => {
    const result = calculateRate(example)!;
    expect(result.yearlyTakeHome).toBe(960_000);
    expect(Math.round(result.tax)).toBe(106_667);
    expect(Math.round(result.billing)).toBe(1_305_333);
    expect(result.workingDays).toBe(230);
    expect(result.hours).toBe(1150);
    expect(Math.round(result.hourly)).toBe(1135);
    expect(Math.round(result.daily)).toBe(5675);
  });

  it("shows why dividing a salary by office hours is too low", () => {
    expect(Math.round(960_000 / (52 * 40))).toBe(462);
  });

  it("leaves exactly the take-home once tax and costs are paid", () => {
    const { billing, tax, cushionAmount } = calculateRate(example)!;
    expect(
      (billing - cushionAmount - example.yearlyCosts - tax) / 12,
    ).toBeCloseTo(80_000, 6);
  });

  it("gives nothing when there is nothing to bill", () => {
    expect(calculateRate({ ...example, weeksOff: 52 })).toBeUndefined();
    expect(calculateRate({ ...example, hoursPerDay: 0 })).toBeUndefined();
    expect(calculateRate({ ...example, taxRate: 100 })).toBeUndefined();
  });
});
