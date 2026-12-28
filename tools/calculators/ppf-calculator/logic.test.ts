import { describe, expect, it } from "vitest";

import { growPpf, type PpfPlan } from "./logic";

const plan: PpfPlan = {
  yearly: 150_000,
  timing: "april",
  rate: 7.1,
  balance: 0,
  years: 15,
  depositYears: 15,
};

describe("growPpf", () => {
  it("matches the well-known figure for ₹1.5 lakh a year", () => {
    const { balance, deposited } = growPpf(plan);
    expect(deposited).toBe(2_250_000);
    // Published tables say ₹40,68,209; rounding interest each year moves it by a few rupees.
    expect(Math.abs(balance - 4_068_209)).toBeLessThan(10);
  });

  it("earns a full year on an April deposit and nothing on one in late March", () => {
    expect(growPpf({ ...plan, years: 1 }).interest).toBe(10_650);
    expect(growPpf({ ...plan, years: 1, timing: "march" }).interest).toBe(0);
  });

  it("loses one month's interest on every deposit after the 5th", () => {
    const first = (timing: PpfPlan["timing"]) =>
      growPpf({ ...plan, years: 1, timing }).interest;
    // 12,500 for 78 months in all against 66.
    expect(first("monthly")).toBe(Math.round((12_500 * 78 * 7.1) / 1200));
    expect(first("monthly-late")).toBe(Math.round((12_500 * 66 * 7.1) / 1200));
  });

  it("goes on earning after deposits stop", () => {
    const { rows } = growPpf({ ...plan, years: 20 });
    expect(rows[15].deposit).toBe(0);
    expect(rows[15].balance).toBe(Math.round(rows[14].balance * 1.071));
  });
});

describe("examples on the page", () => {
  it("shows what the timing changes", () => {
    const balances = (
      ["april", "monthly", "monthly-late", "march"] as const
    ).map((timing) => growPpf({ ...plan, timing }).balance);
    expect(balances).toEqual([4_068_208, 3_944_600, 3_922_124, 3_798_514]);
  });

  it.each([
    [20, 6_658_287, 5_732_586],
    [25, 10_308_012, 8_077_890],
    [30, 15_450_907, 11_382_700],
  ])("extends to %i years", (years, paying, waiting) => {
    expect(growPpf({ ...plan, years, depositYears: years }).balance).toBe(
      paying,
    );
    expect(growPpf({ ...plan, years }).balance).toBe(waiting);
  });
});
