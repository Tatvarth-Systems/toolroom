import { describe, expect, it } from "vitest";

import { cad, cadCents } from "../_kit/canada";
import { byLoanYear } from "../../calculators/_kit/loan";
import { content } from "./content";
import {
  calculateMortgage,
  minimumDown,
  premiumRateFor,
  type MortgageInput,
} from "./logic";

const example: MortgageInput = {
  price: 600_000,
  down: 60_000,
  yearlyPercent: 4.5,
  rateType: "fixed",
  years: 25,
  term: 5,
  frequency: "monthly",
  extra: 0,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<MortgageInput> = {}) =>
  calculateMortgage({ ...example, ...patch });

/** All paragraphs of the page as one text. */
const text = content.sections.flatMap((item) => item.paragraphs).join(" ");

describe("Canadian mortgages", () => {
  it("match the table of the Financial Consumer Agency for $300,000 over 25 years", () => {
    for (const [yearlyPercent, payment, fiveYears, all] of [
      [2.5, 1343.9, 34_547.72, 103_169.61],
      [3.4, 1482.02, 47_285.46, 144_606.01],
      [4.5, 1660.42, 63_014.3, 198_125.66],
      [5, 1744.81, 70_211.42, 223_444.49],
      [5.2, 1779.13, 73_097.31, 233_738.23],
    ]) {
      const result = work({ price: 375_000, down: 75_000, yearlyPercent });
      expect(result.payment).toBeCloseTo(payment, 2);
      expect(Math.abs(result.termInterest - fiveYears)).toBeLessThan(0.02);
      expect(Math.abs(result.interest - all)).toBeLessThan(0.02);
    }
  });

  it("match its $400,000 home with insurance at 4%", () => {
    for (const [down, premium, total] of [
      [20_000, 15_200, 643_649],
      [40_000, 11_160, 625_712],
      [80_000, 0, 584_979],
    ]) {
      const result = work({ price: 400_000, down, yearlyPercent: 4 });
      expect(result.premium).toBeCloseTo(premium, 6);
      // The agency's total differs by some dollars because it rounds the payment.
      expect(
        Math.abs(down + result.loan + result.interest - total),
      ).toBeLessThan(60);
    }
  });

  it("ask for the legal down payment", () => {
    expect(minimumDown(400_000)).toBe(20_000);
    expect(minimumDown(600_000)).toBe(35_000);
    expect(minimumDown(1_499_999)).toBeCloseTo(124_999.9, 6);
    expect(minimumDown(1_500_000)).toBe(300_000);
  });

  it("step the insurance down at 10, 15 and 20 percent", () => {
    /** Reads the premium for a share of the price paid down. */
    const rate = (percent: number, years = 25) =>
      premiumRateFor(700_000, 7000 * percent, years);
    expect([5, 9.99, 10, 14.99, 15, 19.99, 20].map((p) => rate(p))).toEqual([
      4, 4, 3.1, 3.1, 2.8, 2.8, 0,
    ]);
    expect(rate(10, 30)).toBeCloseTo(3.3, 9);
    expect(rate(20, 30)).toBe(0);
    expect(premiumRateFor(1_500_000, 150_000, 25)).toBe(0);
  });

  it("agree with the examples in the text", () => {
    const result = work();
    expect(cad(result.loan)).toBe("$556,740");
    for (const figure of [
      cadCents(result.payment),
      cadCents((result.loan * 0.00375) / (1 - 1.00375 ** -300)),
      cad(result.balance),
      cad(result.termInterest),
      cad(result.testPayment),
    ])
      expect(text).toContain(figure);
    expect(result.testRate).toBe(6.5);
    expect(work({ yearlyPercent: 2 }).testRate).toBe(5.25);

    const fast = work({ frequency: "fastBiweekly" });
    expect(text).toContain(cadCents(fast.payment));
    expect(text).toContain(cad(fast.monthlyInterest - fast.interest));
    expect(fast.yearsToPay).toBeLessThan(22);
    for (const [down, premium, payment] of content.sections[1].table!.rows) {
      const row = work({ down: Number(down.replace(/[$,]/g, "")) });
      expect(cad(row.premium)).toBe(premium);
      expect(cadCents(row.payment)).toBe(payment);
    }
  });

  it("clear the loan on every schedule", () => {
    for (const frequency of [
      "monthly",
      "semiMonthly",
      "biweekly",
      "fastBiweekly",
      "weekly",
      "fastWeekly",
    ] as const)
      for (const yearlyPercent of [0, 4.5, 30]) {
        const { rows, loan, perYear } = work({
          frequency,
          yearlyPercent,
          years: 30,
        });
        expect(rows.at(-1)!.balance).toBe(0);
        expect(rows.length).toBeLessThanOrEqual(30 * perYear + 1);
        expect(rows.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(
          loan,
          2,
        );
        expect(byLoanYear(rows, perYear).length).toBe(
          Math.ceil(rows.length / perYear),
        );
      }
  });

  it("finish sooner with extra money", () => {
    const more = work({ extra: 200 });
    expect(more.yearsToPay).toBeLessThan(23);
    expect(more.interest).toBeLessThan(work().interest);
  });
});
