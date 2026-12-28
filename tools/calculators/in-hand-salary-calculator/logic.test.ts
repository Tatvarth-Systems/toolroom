import { describe, expect, it } from "vitest";

import { inHand, type Offer, type Situation } from "./logic";

const offer: Offer = {
  ctc: 1_200_000,
  variable: 0,
  basicPercent: 50,
  pf: "ceiling",
  gratuity: true,
  otherCosts: 0,
};
const situation: Situation = {
  regime: "new",
  deductions: 0,
  professionTax: 2_500,
  monthlyCuts: 0,
};

describe("inHand", () => {
  it("takes PF twice and gratuity once from a CTC of ₹12 lakh", () => {
    const answer = inHand(offer, situation)!;
    expect(answer.basic).toBe(50_000);
    expect(answer.employerPf).toBe(36_000);
    expect(Math.round(answer.gratuity)).toBe(28_846);
    expect(answer.tax).toBe(0);
    // (12,00,000 − 36,000 − 28,846 − 36,000 − 2,500) ÷ 12
    expect(Math.round(answer.monthly)).toBe(91_388);
  });

  it("accounts for every rupee of the CTC", () => {
    const rich = {
      ...offer,
      ctc: 3_000_000,
      variable: 400_000,
      otherCosts: 20_000,
    };
    const answer = inHand(rich, { ...situation, monthlyCuts: 1_000 })!;
    expect(
      answer.yearly +
        answer.tax +
        answer.employeePf +
        answer.employerPf +
        answer.gratuity +
        20_000 +
        12_000 +
        2_500,
    ).toBeCloseTo(3_000_000, 4);
  });

  it("keeps the variable pay out of the ordinary month", () => {
    const answer = inHand(
      { ...offer, ctc: 2_000_000, variable: 300_000 },
      situation,
    )!;
    expect(answer.monthlyGross * 12 + 300_000).toBeCloseTo(answer.gross);
    expect(answer.variableAfterTax).toBeLessThan(300_000);
  });

  it("counts the employee's PF as an old regime deduction", () => {
    const old = { ...situation, regime: "old" as const };
    const answer = inHand({ ...offer, pf: "full" }, old)!;
    // Gross less 50,000 standard, 72,000 PF and 2,500 profession tax.
    expect(answer.taxable).toBeCloseTo(answer.gross - 124_500);
  });

  it("taxes an employer's PF money above ₹7.5 lakh", () => {
    const answer = inHand(
      { ...offer, ctc: 20_000_000, pf: "full" },
      situation,
    )!;
    expect(answer.employerPf).toBe(1_200_000);
    expect(answer.taxable).toBeCloseTo(answer.gross + 450_000 - 75_000);
  });

  it("refuses parts that don't fit in the CTC", () => {
    expect(inHand({ ...offer, basicPercent: 98 }, situation)).toBeUndefined();
  });
});

describe("examples on the page", () => {
  it.each([
    [600_000, 42_590, 42_590],
    [800_000, 58_856, 56_856],
    [1_000_000, 75_122, 71_122],
    [1_200_000, 91_388, 85_388],
    [1_500_000, 108_599, 100_301],
    [2_000_000, 141_876, 129_332],
    [2_500_000, 172_658, 156_128],
    [3_000_000, 200_943, 180_687],
  ])("CTC of %d", (ctc, onCeiling, onFull) => {
    const monthly = (pf: "ceiling" | "full") =>
      Math.round(inHand({ ...offer, ctc, pf }, situation)!.monthly);
    expect([monthly("ceiling"), monthly("full")]).toEqual([onCeiling, onFull]);
  });

  it("shows a bigger CTC paying less each month", () => {
    const monthly = (ctc: number, variable: number) =>
      Math.round(inHand({ ...offer, ctc, variable }, situation)!.monthly);
    expect(monthly(1_200_000, 100_000)).toBe(83_255);
    expect(monthly(1_350_000, 300_000)).toBe(79_188);
  });
});
