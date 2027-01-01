import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";

import { BANK_RATE_CHANGES } from "./bank-rate";
import {
  calculateLateInterest,
  fixedSum,
  referenceDay,
  referenceRate,
} from "./logic";

/** Reads a date that is known to be real. */
const day = (iso: string) => parseDay(iso)!;

describe("referenceRate", () => {
  it("uses the rate on the last 30 June or 31 December", () => {
    expect(toIsoDate(referenceDay(day("2026-01-01")))).toBe("2025-12-31");
    expect(toIsoDate(referenceDay(day("2026-06-30")))).toBe("2025-12-31");
    expect(toIsoDate(referenceDay(day("2026-07-01")))).toBe("2026-06-30");
    expect(toIsoDate(referenceDay(day("2026-12-31")))).toBe("2026-06-30");
  });

  it("matches the table on the page", () => {
    const starts = [
      "2024-01-01",
      "2024-07-01",
      "2025-01-01",
      "2025-07-01",
      "2026-01-01",
      "2026-07-01",
    ];
    expect(starts.map((start) => referenceRate(day(start))!.rate)).toEqual([
      5.25, 5.25, 4.75, 4.25, 3.75, 3.75,
    ]);
  });

  it("ignores the November 2026 rise until 2027, and says when a rate isn't settled", () => {
    expect(referenceRate(day("2026-12-01"))).toMatchObject({
      rate: 3.75,
      provisional: false,
    });
    expect(referenceRate(day("2027-01-01"))).toMatchObject({
      rate: 4,
      provisional: false,
    });
    expect(referenceRate(day("2027-07-01"))?.provisional).toBe(true);
  });

  it("has no rate for debts older than the list", () => {
    expect(referenceRate(day("2009-06-30"))).toBeUndefined();
    expect(referenceRate(day("2009-07-01"))?.rate).toBe(0.5);
  });

  it("lists real dates in order", () => {
    const days = BANK_RATE_CHANGES.map((change) => parseDay(change.from));
    expect(days.every((value) => value !== undefined)).toBe(true);
    expect(days).toEqual([...days].sort((a, b) => a! - b!));
  });
});

describe("calculateLateInterest", () => {
  it("agrees with the GOV.UK example: £1,000 at 8.5% is £85 a year, 23p a day", () => {
    const result = calculateLateInterest({
      amount: 1000,
      dueDay: day("2026-01-01"),
      endDay: day("2026-01-01") + 50,
      rate: 8.5,
      addFixedSum: false,
    });
    expect(result.perYear).toBe(85);
    expect(result.perDay).toBeCloseTo(0.23, 2);
    // GOV.UK rounds the day to 23p first and gets £11.50.
    expect(result.interest).toBe(11.64);
  });

  it("works out the example on the page", () => {
    const result = calculateLateInterest({
      amount: 2400,
      dueDay: day("2026-09-30"),
      endDay: day("2026-12-15"),
      rate: 11.75,
      addFixedSum: true,
    });
    expect(result).toMatchObject({
      daysLate: 76,
      perYear: 282,
      interest: 58.72,
      fixedSum: 70,
      claim: 128.72,
      total: 2528.72,
    });
    expect(result.perDay).toBeCloseTo(0.77, 2);
  });

  it("claims nothing when paid on time", () => {
    const input = { amount: 500, dueDay: 100, rate: 11.75, addFixedSum: true };
    for (const endDay of [90, 100]) {
      expect(calculateLateInterest({ ...input, endDay })).toMatchObject({
        daysLate: 0,
        claim: 0,
        total: 500,
      });
    }
  });

  it("sets the fixed sum by the size of the debt", () => {
    expect(
      [999.99, 1000, 9999.99, 10_000].map((amount) => fixedSum(amount)),
    ).toEqual([40, 70, 70, 100]);
  });
});
