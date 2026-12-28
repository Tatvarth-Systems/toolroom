import { describe, expect, it } from "vitest";

import { growFund, type PfPlan } from "./logic";

const plan: PfPlan = {
  basic: 25_000,
  base: "ceiling",
  pensionMember: true,
  voluntaryPercent: 0,
  balance: 0,
  raise: 0,
  interest: 8.25,
  years: 1,
};

describe("growFund", () => {
  it("counts interest from the month after each contribution", () => {
    // ₹3,917 a month earns for 11, 10, … 0 months.
    const growth = growFund(plan);
    expect(growth.interest).toBe(Math.round((3_917 * 66 * 8.25) / 1200));
    expect(growth.balance).toBe(3_917 * 12 + growth.interest);
    expect(growth.pension).toBe(2_083 * 12);
  });

  it("gives a full year's interest on the money already there", () => {
    expect(growFund({ ...plan, basic: 0, balance: 100_000 }).balance).toBe(
      108_250,
    );
  });

  it("adds up to the balance over many years", () => {
    const growth = growFund({
      ...plan,
      base: "full",
      voluntaryPercent: 5,
      raise: 6,
      years: 20,
      balance: 50_000,
    });
    expect(
      50_000 + growth.employee + growth.employer + growth.interest,
    ).toBeCloseTo(growth.balance, 4);
    expect(growth.rows).toHaveLength(20);
  });

  it("stops growing at the ceiling even when pay rises", () => {
    const { rows } = growFund({ ...plan, raise: 10, years: 3 });
    expect(rows[2].employee).toBe(rows[0].employee);
  });
});

describe("examples on the page", () => {
  it.each([
    [{}, 3_699_098],
    [{ voluntaryPercent: 10 }, 6_060_046],
    [{ basic: 60_000, pensionMember: false }, 5_666_241],
    [{ basic: 60_000, base: "full" as const }, 11_631_840],
  ])("%o after 25 years", (change, balance) => {
    expect(growFund({ ...plan, years: 25, ...change }).balance).toBe(balance);
  });
});
