import { describe, expect, it } from "vitest";

import { calculateSelfEmploymentTax, type SelfEmploymentInput } from "./logic";

const example: SelfEmploymentInput = {
  year: 2026,
  status: "single",
  profit: 60_000,
  wages: 0,
};

/** Rounds to whole dollars, as tax forms allow. */
const dollars = (value: number) => Math.round(value);

describe("calculateSelfEmploymentTax", () => {
  it("follows Schedule SE (the example on the page)", () => {
    const result = calculateSelfEmploymentTax(example);
    expect(result.netEarnings).toBeCloseTo(55_410, 6);
    expect(result.socialSecurity).toBeCloseTo(6870.84, 2);
    expect(result.medicare).toBeCloseTo(1606.89, 2);
    expect(dollars(result.total)).toBe(8478);
    expect(dollars(result.deduction)).toBe(4239);
    expect(dollars(result.total / 4)).toBe(2119);
    expect(result.additionalMedicare).toBe(0);
  });

  it("matches the table on the page", () => {
    const totals = [10_000, 25_000, 50_000, 100_000, 200_000].map((profit) =>
      dollars(calculateSelfEmploymentTax({ ...example, profit }).total),
    );
    expect(totals).toEqual([1413, 3532, 7065, 14_130, 28_234]);
  });

  it("stops Social Security tax at the yearly limit, counting wages first", () => {
    const high = { ...example, profit: 300_000 };
    expect(calculateSelfEmploymentTax(high).socialSecurity).toBeCloseTo(
      22_878,
      6,
    );
    expect(
      calculateSelfEmploymentTax({ ...high, year: 2027 }).socialSecurity,
    ).toBeCloseTo(23_845.2, 6);
    expect(
      calculateSelfEmploymentTax({ ...example, wages: 150_000 })
        .socialSecurityEarnings,
    ).toBe(34_500);
    expect(
      calculateSelfEmploymentTax({ ...example, wages: 184_500 }),
    ).toMatchObject({ socialSecurity: 0 });
  });

  it("adds 0.9% above the threshold, which wages use up first", () => {
    const base = { ...example, profit: 100_000, wages: 150_000 };
    expect(calculateSelfEmploymentTax(base).additionalMedicare).toBeCloseTo(
      (92_350 - 50_000) * 0.009,
      6,
    );
    expect(
      calculateSelfEmploymentTax({ ...base, status: "joint" })
        .additionalMedicare,
    ).toBe(0);
    expect(
      calculateSelfEmploymentTax({
        ...base,
        status: "joint",
        spouseWages: 100_000,
      }).additionalMedicare,
    ).toBeCloseTo(92_350 * 0.009, 6);
    expect(
      calculateSelfEmploymentTax({ ...base, spouseWages: 900_000 })
        .additionalMedicare,
    ).toBeCloseTo((92_350 - 50_000) * 0.009, 6);
  });

  it("charges nothing under $400 of net earnings, or on a loss", () => {
    expect(calculateSelfEmploymentTax({ ...example, profit: 433 }).total).toBe(
      0,
    );
    expect(
      calculateSelfEmploymentTax({ ...example, profit: 434 }).total,
    ).toBeGreaterThan(60);
    expect(
      calculateSelfEmploymentTax({ ...example, profit: -5000 }).total,
    ).toBe(0);
  });
});
