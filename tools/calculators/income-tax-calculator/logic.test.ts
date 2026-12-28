import { describe, expect, it } from "vitest";

import { breakEven, underRegime, type TaxInput } from "./logic";

const input: TaxInput = {
  salary: 1_500_000,
  otherIncome: 0,
  age: "below-60",
  basic: 0,
  employerNps: 0,
  hra: 0,
  savings: 0,
  health: 0,
  ownNps: 0,
  homeLoan: 0,
  professionTax: 0,
  others: 0,
};

describe("underRegime", () => {
  it("takes only the standard deduction in the new regime", () => {
    const { bill, deductions } = underRegime(
      { ...input, hra: 200_000, savings: 150_000 },
      "new",
    );
    expect(deductions).toEqual([
      { label: "Standard deduction", amount: 75_000 },
    ]);
    expect(bill).toMatchObject({ income: 1_425_000, total: 97_500 });
  });

  it("charges nothing on a salary of ₹12.75 lakh", () => {
    expect(underRegime({ ...input, salary: 1_275_000 }, "new").bill.total).toBe(
      0,
    );
  });

  it("applies the old regime limits and says what was cut", () => {
    const { deductions } = underRegime(
      { ...input, savings: 200_000, homeLoan: 350_000, professionTax: 2_500 },
      "old",
    );
    expect(deductions).toContainEqual({
      label: "PF, PPF, ELSS and similar",
      amount: 150_000,
      asked: 200_000,
    });
    expect(deductions).toContainEqual({
      label: "Home loan interest",
      amount: 200_000,
      asked: 350_000,
    });
  });

  it("allows 14% of basic pay for the employer's NPS share, 10% in the old regime", () => {
    const nps = { ...input, basic: 600_000, employerNps: 84_000 };
    const share = (regime: "new" | "old") =>
      underRegime(nps, regime).deductions.find(
        ({ label }) => label === "Employer's NPS share",
      )?.amount;
    expect([share("new"), share("old")]).toEqual([84_000, 60_000]);
  });

  it("gives no standard deduction without a salary", () => {
    const { deductions } = underRegime(
      { ...input, salary: 0, otherIncome: 900_000 },
      "new",
    );
    expect(deductions).toEqual([]);
  });
});

describe("breakEven", () => {
  it("finds deductions that make both regimes cost the same", () => {
    const needed = breakEven(input)!;
    const old = (others: number) =>
      underRegime({ ...input, others }, "old").bill.total;
    const target = underRegime(input, "new").bill.total;
    expect(old(needed)).toBeLessThanOrEqual(target);
    expect(old(needed - 200)).toBeGreaterThan(target);
  });

  it("has no answer when the new regime is free", () => {
    expect(breakEven({ ...input, salary: 1_200_000 })).toBeUndefined();
  });
});

describe("examples on the page", () => {
  it.each([
    [1_300_000, 26_000, 687_500],
    [1_500_000, 97_500, 543_800],
    [2_000_000, 192_400, 708_400],
    [2_500_000, 319_800, 800_000],
    [3_000_000, 475_800, 800_000],
  ])("salary of %d", (salary, tax, needed) => {
    expect(underRegime({ ...input, salary }, "new").bill.total).toBe(tax);
    expect(breakEven({ ...input, salary })).toBe(needed);
  });
});
