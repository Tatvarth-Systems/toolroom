import { describe, expect, it } from "vitest";

import { comparePrepayment, type PrepaymentInput } from "./logic";

const LOAN: PrepaymentInput = {
  balance: 4000000,
  yearlyPercent: 8.5,
  monthsLeft: 180,
  extra: 500000,
  kind: "once",
  startMonth: 1,
  feePercent: 0,
};

describe("comparePrepayment", () => {
  // The table in the article.
  it.each<[Partial<PrepaymentInput>, number, number]>([
    [{}, 1041194, 39],
    [{ startMonth: 121 }, 213347, 18],
    [{ extra: 5000, kind: "monthly" }, 694856, 35],
    [{ extra: 39390, kind: "yearly", startMonth: 12 }, 461335, 24],
  ])("%j", (change, saved, months) => {
    const answer = comparePrepayment({ ...LOAN, ...change });
    expect(Math.round(answer.saved)).toBe(saved);
    expect(answer.monthsSaved).toBe(months);
  });

  it("offers a lower EMI that ends on the same date", () => {
    const { payment, before, lower } = comparePrepayment(LOAN);
    expect(Math.round(payment)).toBe(39390);
    expect(Math.round(lower?.payment ?? 0)).toBe(34452);
    expect(lower?.rows).toHaveLength(180);
    expect(lower?.rows.at(-1)).toMatchObject({ month: 180, balance: 0 });
    expect(Math.round(before.interest - (lower?.interest ?? 0))).toBe(383785);
  });

  it("charges the fee only on what was prepaid", () => {
    expect(
      comparePrepayment({ ...LOAN, feePercent: 2 }).shorter.fees,
    ).toBeCloseTo(10000, 6);
    const cleared = comparePrepayment({
      ...LOAN,
      extra: 9000000,
      feePercent: 2,
    });
    expect(cleared.shorter.rows).toHaveLength(1);
    expect(cleared.shorter.fees).toBeLessThan(80000);
    expect(cleared.lower).toBeUndefined();
  });

  it("has no lower EMI for repeated payments or one with the last EMI", () => {
    expect(
      comparePrepayment({ ...LOAN, kind: "monthly" }).lower,
    ).toBeUndefined();
    expect(
      comparePrepayment({ ...LOAN, startMonth: 180 }).lower,
    ).toBeUndefined();
  });
});
