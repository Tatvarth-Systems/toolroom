import { describe, expect, it } from "vitest";

import { addMonths, formatDay, parseDay, toIsoDate } from "./dates";

/** Reads a date that is known to be valid. */
const day = (iso: string): number => parseDay(iso)!;

describe("dates", () => {
  it("reads and writes the same date", () => {
    expect(toIsoDate(day("2028-02-29"))).toBe("2028-02-29");
    expect(formatDay(day("2026-12-17"))).toBe("17 Dec 2026");
    // Some browsers write "Sept", which would not match the page built on the server.
    expect(formatDay(day("2026-09-30"))).toBe("30 Sep 2026");
  });

  it("rejects dates that don't exist", () => {
    expect(parseDay("2026-02-29")).toBeUndefined();
    expect(parseDay("2026-13-01")).toBeUndefined();
    expect(parseDay("")).toBeUndefined();
  });

  it("counts days across a leap year", () => {
    expect(day("2028-03-01") - day("2028-02-28")).toBe(2);
  });

  it("clamps month ends", () => {
    expect(toIsoDate(addMonths(day("2027-01-31"), 1))).toBe("2027-02-28");
    expect(toIsoDate(addMonths(day("2027-01-31"), 2))).toBe("2027-03-31");
    expect(toIsoDate(addMonths(day("2026-12-15"), 1))).toBe("2027-01-15");
  });
});
