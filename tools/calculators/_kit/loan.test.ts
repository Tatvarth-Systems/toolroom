import { describe, expect, it } from "vitest";

import {
  byLoanYear,
  loanPayment,
  loanSchedule,
  monthlyRate,
  totalInterest,
} from "./loan";

describe("loanPayment", () => {
  it("matches the standard EMI formula", () => {
    const rate = monthlyRate(8.5);
    const factor = (1 + rate) ** 240;
    expect(loanPayment(5000000, rate, 240)).toBeCloseTo(
      (5000000 * rate * factor) / (factor - 1),
      4,
    );
    expect(loanPayment(5000000, rate, 240)).toBeCloseTo(43391.16, 2);
    expect(loanPayment(1200, 0, 12)).toBe(100);
    // A rate this small must not lose its digits.
    expect(loanPayment(1200, 1e-12, 12)).toBeCloseTo(100, 6);
  });
});

describe("loanSchedule", () => {
  it("clears the loan on the last month", () => {
    const payment = loanPayment(5000000, monthlyRate(8.5), 240);
    const rows = loanSchedule(5000000, monthlyRate(8.5), payment);
    expect(rows).toHaveLength(240);
    expect(rows.at(-1)?.balance).toBe(0);
    expect(rows.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(
      5000000,
      1,
    );
    expect(totalInterest(rows)).toBeCloseTo(payment * 240 - 5000000, 1);
  });

  it("applies extra payments and never overpays", () => {
    const rows = loanSchedule(1000, 0, 100, (month) =>
      month === 2 ? 5000 : 0,
    );
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ extra: 800, paid: 900, balance: 0 });
  });

  it("gives nothing when the payment never covers the interest", () => {
    expect(loanSchedule(100000, 0.01, 1000)).toEqual([]);
    expect(loanSchedule(100000, 0.01, 1001).length).toBeGreaterThan(100);
  });

  it("groups by year", () => {
    const years = byLoanYear(loanSchedule(1500, 0, 100));
    expect(
      years.map(({ month, paid, balance }) => [month, paid, balance]),
    ).toEqual([
      [1, 1200, 300],
      [2, 300, 0],
    ]);
  });
});
