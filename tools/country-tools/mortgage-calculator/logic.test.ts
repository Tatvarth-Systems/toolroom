import { describe, expect, it } from "vitest";

import { content } from "./content";
import { calculateMortgage, type MortgageInput } from "./logic";

const example: MortgageInput = {
  price: 400_000,
  down: 40_000,
  yearlyPercent: 7,
  months: 360,
  propertyTax: 4400,
  insurance: 2400,
  hoa: 0,
  pmiPercent: 0.6,
  pmiEnd: "request",
  extra: 0,
};

describe("calculateMortgage", () => {
  it("gives the figures in the text", () => {
    const answer = calculateMortgage(example);
    expect(answer.payment).toBeCloseTo(2395.09, 2);
    expect(answer.total).toBeCloseTo(3141.76, 2);
    expect(Math.round(answer.total - answer.payment)).toBe(747);
    expect(answer.pmi).toBe(180);
    expect(answer.pmiMonths).toBe(101);
    const waiting = calculateMortgage({ ...example, pmiEnd: "automatic" });
    expect(waiting.pmiMonths).toBe(115);
    expect(waiting.pmiTotal - answer.pmiTotal).toBe(2520);
    const extra = calculateMortgage({ ...example, extra: 200 });
    expect(extra.monthsSaved).toBe(75);
    expect(Math.round(extra.usualInterest - extra.interest)).toBe(123_091);
    const short = calculateMortgage({ ...example, months: 180 });
    expect(short.payment).toBeCloseTo(3235.78, 2);
    expect(Math.round(short.interest)).toBe(222_441);
  });

  it("matches the table in the text", () => {
    const table = content.sections.find(({ table }) => table)!.table!;
    for (const [rate, payment, interest] of table.rows) {
      const answer = calculateMortgage({
        ...example,
        yearlyPercent: Number.parseFloat(rate),
      });
      const read = (text: string) => Number(text.replace(/[$,]/g, ""));
      expect(answer.payment).toBeCloseTo(read(payment), 2);
      expect(Math.round(answer.interest)).toBe(read(interest));
    }
  });

  it("charges no PMI from 20% down", () => {
    const answer = calculateMortgage({ ...example, down: 80_000 });
    expect(answer.pmi).toBe(0);
    expect(answer.pmiMonths).toBe(0);
  });

  it("ends PMI by the middle of the term when the balance falls slowly", () => {
    const slow = { ...example, down: 4000, yearlyPercent: 14 };
    expect(calculateMortgage({ ...slow, pmiEnd: "automatic" }).pmiMonths).toBe(
      180,
    );
    expect(calculateMortgage(slow).pmiMonths).toBe(180);
  });

  it("lets extra payments bring the request forward but not the automatic end", () => {
    const extra = { ...example, extra: 200 };
    expect(calculateMortgage(extra).pmiMonths).toBe(67);
    expect(calculateMortgage({ ...extra, pmiEnd: "automatic" }).pmiMonths).toBe(
      115,
    );
  });

  it("handles a loan without interest", () => {
    const free = calculateMortgage({ ...example, yearlyPercent: 0 });
    expect(free.payment).toBe(1000);
    expect(free.interest).toBe(0);
  });
});
