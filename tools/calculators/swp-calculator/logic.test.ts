import { describe, expect, it } from "vitest";

import { amountFor, runSwp, type SwpPlan } from "./logic";

const plan: SwpPlan = {
  amount: 5_000_000,
  monthly: 40_000,
  rate: 8,
  raise: 0,
};

describe("runSwp", () => {
  it("lasts as many months as the money allows without growth", () => {
    const answer = runSwp({ ...plan, rate: 0 });
    expect(answer).toMatchObject({
      months: 125,
      withdrawn: 5_000_000,
      runsOut: true,
    });
  });

  it("never runs out when withdrawals stay under the growth", () => {
    const answer = runSwp({ ...plan, monthly: 30_000 });
    expect(answer.runsOut).toBe(false);
    expect(answer.balance).toBeGreaterThan(5_000_000);
  });

  it("accounts for every rupee", () => {
    const { rows, balance, withdrawn } = runSwp({ ...plan, raise: 6 }, 10);
    const growth = rows.reduce((sum, row) => sum + row.growth, 0);
    expect(5_000_000 + growth - withdrawn).toBeCloseTo(balance, 3);
  });

  it("ends sooner after a bad first year", () => {
    const usual = runSwp({ ...plan, raise: 6 });
    const bad = runSwp({ ...plan, raise: 6 }, undefined, -20);
    expect(bad.months).toBeLessThan(usual.months);
  });
});

describe("amountFor", () => {
  it("finds the amount that empties the fund at the end", () => {
    const { amount, rate } = plan;
    const monthly = amountFor({ amount, rate, raise: 0 }, 20);
    // The EMI on the same sum, rate and time.
    expect(monthly).toBeCloseTo(41_822, 0);
    expect(
      runSwp({ amount, rate, raise: 0, monthly }, 20).balance,
    ).toBeLessThan(1);
  });
});

describe("examples on the page", () => {
  it.each([
    [25_000, 720, 258],
    [30_000, 720, 206],
    [40_000, 270, 147],
  ])("lasts this long with %i a month", (monthly, flat, raised) => {
    expect(runSwp({ ...plan, monthly }).months).toBe(flat);
    expect(runSwp({ ...plan, monthly, raise: 6 }).months).toBe(raised);
  });

  it.each([
    [15, 47_783, 33_553],
    [20, 41_822, 26_463],
    [25, 38_591, 22_242],
    [30, 36_688, 19_454],
  ])("allows this much for %i years", (years, flat, raised) => {
    const { amount, rate } = plan;
    expect(Math.round(amountFor({ amount, rate, raise: 0 }, years))).toBe(flat);
    expect(Math.round(amountFor({ amount, rate, raise: 6 }, years))).toBe(
      raised,
    );
  });

  it("shortens the plan after a fall of 20%", () => {
    const run = runSwp({ ...plan, monthly: 30_000, raise: 6 }, undefined, -20);
    expect(run.months).toBe(147);
  });
});
