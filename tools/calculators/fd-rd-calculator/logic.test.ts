import { describe, expect, it } from "vitest";

import {
  effectiveYield,
  fixedDeposit,
  recurringDeposit,
  termInYears,
} from "./logic";

describe("fixedDeposit", () => {
  it("compounds full quarters", () => {
    const fd = fixedDeposit(100000, 7, 5, "4");
    expect(Math.round(fd.maturity)).toBe(141478);
    expect(fd).toMatchObject({ periods: 20, leftover: 0, simple: false });
    expect(Math.round(fixedDeposit(300000, 7, 5, "4").interest)).toBe(124433);
  });

  it("pays simple interest on the days left over", () => {
    const fd = fixedDeposit(100000, 7, termInYears(444, "days"), "4");
    expect(Math.round(fd.maturity)).toBe(108810);
    expect(fd.periods).toBe(4);
    expect(fd.leftover * 365).toBeCloseTo(79, 8);
  });

  it("pays simple interest under six months", () => {
    const fd = fixedDeposit(100000, 7, termInYears(90, "days"), "4");
    expect(fd.simple).toBe(true);
    expect(fd.interest).toBeCloseTo((100000 * 0.07 * 90) / 365, 8);
    expect(
      fixedDeposit(100000, 7, termInYears(6, "months"), "4"),
    ).toMatchObject({ simple: false, periods: 2 });
  });

  it("counts whole periods for every whole number of months", () => {
    for (let months = 6; months <= 240; months += 3)
      expect(fixedDeposit(1, 7, months / 12, "4").periods).toBe(months / 3);
  });

  it("pays interest out", () => {
    const quarterly = fixedDeposit(100000, 7, 5, "pay-quarter");
    expect(quarterly.maturity).toBe(100000);
    expect(quarterly.payout).toBeCloseTo(1750, 8);
    expect(quarterly.interest).toBeCloseTo(35000, 8);
    expect(fixedDeposit(100000, 7, 5, "pay-month").payout).toBeCloseTo(
      579.96,
      2,
    );
  });
});

describe("recurringDeposit", () => {
  it("grows each instalment for the months it is held", () => {
    expect(Math.round(recurringDeposit(5000, 7, 60).maturity)).toBe(359664);
    expect(recurringDeposit(5000, 0, 12)).toMatchObject({
      maturity: 60000,
      interest: 0,
    });
  });
});

describe("effectiveYield", () => {
  it.each([
    [6, 6.14],
    [6.5, 6.66],
    [7, 7.19],
    [7.5, 7.71],
    [8, 8.24],
  ])("%d%% is %d%% a year", (rate, yearly) =>
    expect(effectiveYield(rate, 4)).toBeCloseTo(yearly, 2),
  );
});
