import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";

import {
  dayOfYear,
  isoText,
  isoWeek,
  isoWeekDates,
  isoWeeksIn,
  usWeek,
} from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

describe("isoWeek", () => {
  it.each([
    ["2027-01-01", "2026-W53"],
    ["2027-01-03", "2026-W53"],
    ["2027-01-04", "2027-W01"],
    ["2024-12-30", "2025-W01"],
    ["2026-12-22", "2026-W52"],
    ["2021-01-03", "2020-W53"],
  ])("puts %s in %s", (date, week) =>
    expect(isoText(isoWeek(day(date)))).toBe(week),
  );

  // The table in the article.
  it.each([
    [2025, "30 Dec 2024", 52],
    [2026, "29 Dec 2025", 53],
    [2027, "4 Jan 2027", 52],
    [2028, "3 Jan 2028", 52],
    [2029, "1 Jan 2029", 52],
    [2030, "31 Dec 2029", 52],
    [2032, "29 Dec 2031", 53],
  ])("starts and sizes %d", (year, start, weeks) => {
    expect(formatDay(isoWeekDates(year, 1).from)).toBe(start);
    expect(isoWeeksIn(year)).toBe(weeks);
  });

  it("goes from week to dates and back for every week", () => {
    for (let year = 1995; year < 2045; year += 1)
      for (let week = 1; week <= isoWeeksIn(year); week += 1) {
        const { from, to } = isoWeekDates(year, week);
        expect(isoWeek(from)).toEqual({ year, week });
        expect(isoWeek(to)).toEqual({ year, week });
      }
  });
});

describe("other counts", () => {
  it("counts American weeks from Sunday", () => {
    expect(
      ["2027-01-01", "2027-01-02", "2027-01-03", "2027-12-31"].map((date) =>
        usWeek(day(date)),
      ),
    ).toEqual([1, 1, 2, 53]);
  });

  it("numbers the days of a year", () => {
    expect(dayOfYear(day("2027-02-01"))).toEqual({ number: 32, left: 333 });
    expect(dayOfYear(day("2028-12-31"))).toEqual({ number: 366, left: 0 });
  });
});
