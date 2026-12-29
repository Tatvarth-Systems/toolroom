import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";

import { content } from "./content";
import { calculateMileage, irsRate, RATE_PERIODS, type Trip } from "./logic";

/** Builds a trip. */
const trip = (
  date: string,
  miles = 100,
  purpose: Trip["purpose"] = "business",
): Trip => ({ day: parseDay(date)!, miles, purpose, note: "" });

describe("irsRate", () => {
  it("changes on the right days", () => {
    const rate = (date: string) => irsRate(parseDay(date)!, "business");
    expect(rate("2023-12-31")).toBeUndefined();
    expect(rate("2025-12-31")).toBe(70);
    expect(rate("2026-01-01")).toBe(72.5);
    expect(rate("2026-06-30")).toBe(72.5);
    expect(rate("2026-07-01")).toBe(76);
    expect(rate("2027-01-01")).toBe(76.5);
    expect(rate("2028-01-01")).toBeUndefined();
  });

  it("leaves no gap between the periods", () => {
    for (const [index, period] of RATE_PERIODS.slice(1).entries())
      expect(parseDay(RATE_PERIODS[index].from)! - parseDay(period.to)!).toBe(
        1,
      );
  });

  it("matches the table in the text", () => {
    expect(content.sections[0].table!.rows.map((row) => row.slice(1))).toEqual(
      RATE_PERIODS.map(({ business, medical }) => [
        String(business),
        String(medical),
        "14",
      ]),
    );
  });
});

describe("calculateMileage", () => {
  it("prices each trip by its own date, oldest first", () => {
    const result = calculateMileage([
      trip("2027-01-15"),
      trip("2026-06-15"),
      trip("2026-07-15"),
    ]);
    expect(result.trips.map(({ amount }) => amount)).toEqual([72.5, 76, 76.5]);
    expect(result.total).toBe(225);
    expect(result.miles).toBe(300);
    expect(result.groups).toHaveLength(3);
  });

  it("uses an employer's rate for business only and compares it", () => {
    const result = calculateMileage(
      [trip("2027-02-01"), trip("2027-02-02", 10, "medical")],
      80,
    );
    expect(result.total).toBe(82.25);
    expect(result.businessPaid - result.businessAtIrs).toBeCloseTo(3.5, 6);
  });

  it("counts trips without a rate instead of guessing", () => {
    const result = calculateMileage([trip("2019-02-01"), trip("2027-02-01")]);
    expect(result.unknown).toBe(1);
    expect(result.total).toBe(76.5);
  });

  it("adds rounded amounts, so the lines match the total", () => {
    const result = calculateMileage([
      trip("2027-02-01", 0.3),
      trip("2027-02-02", 0.3),
      trip("2027-02-03", 0.3),
    ]);
    expect(result.total).toBe(0.69);
    expect(result.miles).toBe(0.9);
  });
});
