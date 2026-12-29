import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";

import { content } from "./content";
import {
  entitlement,
  fullYear,
  irregularHoliday,
  monthsStarted,
  shiftsPerWeek,
} from "./logic";

/** Reads a date that is known to be right. */
const day = (text: string) => parseDay(text)!;

/** Works out the holiday between two dates of a leave year. */
const work = (
  daysPerWeek: number,
  yearStart: string,
  start?: string,
  end?: string,
) =>
  entitlement(daysPerWeek, {
    yearStart: day(yearStart),
    start: start ? day(start) : undefined,
    end: end ? day(end) : undefined,
  }).days;

describe("fullYear", () => {
  it("matches the table in the text", () => {
    for (const [days, holiday] of content.sections[0].table!.rows)
      expect(String(fullYear(Number(days)))).toBe(holiday);
  });

  it("averages shift patterns", () => {
    expect(fullYear(shiftsPerWeek(4, 8))).toBe(19.6);
    expect(fullYear(shiftsPerWeek(5, 8))).toBe(24.5);
  });
});

describe("entitlement", () => {
  it("matches the GOV.UK examples for people who start during the year", () => {
    expect(work(5, "2019-01-01", "2019-07-01")).toBe(14);
    expect(work(5, "2019-04-01", "2019-09-02")).toBe(16.5);
    expect(work(4, "2019-01-01", "2019-02-18")).toBe(21);
    expect(work(5, "2019-01-01", "2019-08-19")).toBe(12);
    expect(work(shiftsPerWeek(5, 8), "2019-01-01", "2019-08-13")).toBe(10.5);
    expect(work(5, "2024-04-01", "2024-09-23")).toBe(16.5);
  });

  it("matches the GOV.UK examples for people who leave", () => {
    expect(work(6, "2019-07-01", undefined, "2019-11-16")).toBe(10.7);
    expect(work(4, "2019-04-01", undefined, "2019-07-25")).toBe(7.1);
  });

  it("counts the days of someone who starts and leaves", () => {
    const result = entitlement(5, {
      yearStart: day("2019-01-01"),
      start: day("2019-06-03"),
      end: day("2019-08-09"),
    });
    expect(result.employed).toBe(68);
    expect(result.days).toBe(5.3);
  });

  it("gives the whole year to someone there from the first to the last day", () => {
    expect(work(5, "2026-01-01")).toBe(28);
    expect(work(5, "2026-01-01", "2026-01-01")).toBe(28);
    expect(work(3, "2026-01-01", undefined, "2026-12-31")).toBe(16.8);
  });
});

describe("monthsStarted", () => {
  it("counts a month as soon as it begins", () => {
    const yearEnd = day("2026-12-31");
    expect(monthsStarted(day("2026-12-31"), yearEnd)).toBe(1);
    expect(monthsStarted(day("2026-11-30"), yearEnd)).toBe(2);
    expect(monthsStarted(day("2026-01-01"), yearEnd)).toBe(12);
  });
});

describe("irregularHoliday", () => {
  it("rounds each pay period to the hour", () => {
    expect(irregularHoliday([30]).holiday).toBe(4);
    const result = irregularHoliday([30, 22.5, 0, 4]);
    expect(result.periods.map(({ holiday }) => holiday)).toEqual([4, 3, 0, 0]);
    expect(result.worked).toBe(56.5);
    expect(result.holiday).toBe(7);
  });
});
