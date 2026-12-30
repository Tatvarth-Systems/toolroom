import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

import { content } from "./content";
import { calculateGratuity, countService, type GratuityInput } from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string) => parseDay(text)!;

const example: GratuityInput = {
  basic: 10_000,
  start: day("2020-03-01"),
  end: day("2026-12-31"),
  unpaidDays: 0,
  hoursPercent: 100,
  owed: 0,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<GratuityInput> = {}) =>
  calculateGratuity({ ...example, ...patch });

/** Works out gratuity for a number of full years. */
const afterYears = (years: number, patch: Partial<GratuityInput> = {}) =>
  work({
    start: day("2000-01-01"),
    end: day(`${2000 + years - 1}-12-31`),
    ...patch,
  });

describe("countService", () => {
  it("counts the last day and keeps leap years whole", () => {
    expect(countService(day("2022-01-01"), day("2024-12-31"), 0)).toEqual({
      years: 3,
      days: 0,
      total: 3,
    });
    expect(countService(day("2024-02-29"), day("2025-02-27"), 0).years).toBe(1);
    expect(countService(day("2025-01-01"), day("2025-12-30"), 0)).toMatchObject(
      { years: 0, days: 364 },
    );
  });

  it("leaves out unpaid days", () => {
    expect(
      countService(day("2022-01-01"), day("2024-12-31"), 60),
    ).toMatchObject({ years: 2, days: 305 });
    expect(countService(day("2025-01-01"), day("2025-01-10"), 10).total).toBe(
      0,
    );
  });
});

describe("calculateGratuity", () => {
  it("matches the example and the table in the text", () => {
    const result = work();
    expect(result.service).toMatchObject({ years: 6, days: 306 });
    expect(result.later * 30).toBeCloseTo(55.15, 2);
    expect(Math.round(result.gratuity)).toBe(53_384);
    for (const [years, days, amount] of content.sections[0].table!.rows) {
      const row = afterYears(Number(years));
      expect(row.daysOfPay).toBe(Number(days));
      expect(
        formatMoney(Math.round(row.gratuity), "AED").replace(/\s/g, " "),
      ).toBe(amount);
    }
  });

  it("pays nothing before a full year", () => {
    const short = work({ start: day("2026-01-02") });
    expect(short.eligible).toBe(false);
    expect(short.gratuity).toBe(0);
    expect(work({ start: day("2026-01-01") }).gratuity).toBeCloseTo(7000, 6);
    expect(work({ start: day("2026-01-01"), unpaidDays: 1 }).gratuity).toBe(0);
  });

  it("stops at two years' basic pay", () => {
    expect(afterYears(25).gratuity).toBeCloseTo(235_000, 6);
    expect(afterYears(26).gratuity).toBe(240_000);
    expect(afterYears(26).perMonth).toBe(0);
  });

  it("scales for part-time work and takes off debts", () => {
    expect(afterYears(5, { hoursPercent: 50 }).gratuity).toBeCloseTo(17_500, 6);
    expect(afterYears(5, { owed: 5000 }).payable).toBeCloseTo(30_000, 6);
    expect(afterYears(5, { owed: 50_000 }).payable).toBe(0);
  });

  it("grows by the shares of basic pay that the savings scheme uses", () => {
    expect(afterYears(2).perMonth / 10_000).toBeCloseTo(0.0583, 4);
    expect(afterYears(8).perMonth / 10_000).toBeCloseTo(0.0833, 4);
  });
});
