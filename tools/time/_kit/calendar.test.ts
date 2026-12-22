import { describe, expect, it } from "vitest";

import { addMonths, parseDay } from "@/lib/dates";

import {
  calendarGap,
  countWeekdays,
  formatLongDay,
  gapText,
  weekdayOf,
} from "./calendar";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

describe("weekdays", () => {
  it("names days on both sides of 1970", () => {
    expect(formatLongDay(day("2027-01-01"))).toBe("Friday, 1 Jan 2027");
    expect(formatLongDay(day("1947-08-15"))).toBe("Friday, 15 Aug 1947");
  });

  it("counts Mondays to Fridays the same way as looking at each day", () => {
    for (let start = -10; start < 10; start += 1)
      for (let length = 0; length < 30; length += 1) {
        const slow = Array.from({ length }, (_, i) =>
          weekdayOf(start + i),
        ).filter((weekday) => weekday % 6 !== 0).length;
        expect(countWeekdays(start, length)).toBe(slow);
      }
  });
});

describe("calendarGap", () => {
  it.each([
    ["1998-08-15", "2026-12-22", "28 years 4 months 7 days"],
    ["2027-01-31", "2027-02-28", "1 month"],
    ["2027-01-31", "2027-03-01", "1 month 1 day"],
    ["2004-02-29", "2027-02-28", "23 years"],
    ["2027-05-05", "2027-05-05", "0 days"],
  ])("from %s to %s", (from, to, text) =>
    expect(gapText(calendarGap(day(from), day(to)))).toBe(text),
  );

  it("always adds back up to the later date", () => {
    const from = day("2023-12-31");
    for (let to = from; to < from + 1500; to += 1) {
      const { years, months, days } = calendarGap(from, to);
      expect(addMonths(from, years * 12 + months) + days).toBe(to);
      expect(months).toBeLessThan(12);
      expect(days).toBeLessThan(31);
    }
  });
});
