import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";
import {
  holidaysBetween,
  type RegionId,
} from "@/tools/office/_kit/world-holidays";

import { formatLongDay } from "../_kit/calendar";
import { countWorkingDays, finishDate, isWeeklyOff } from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

const NONE = new Set<number>();
const REPUBLIC_DAY = new Set([day("2027-01-26")]);

describe("public holidays in the article", () => {
  /** Counts the working days of 2027 in a region with weekends off. */
  const inYear = (region: RegionId) => {
    const from = day("2027-01-01");
    const to = day("2027-12-31");
    const { holidays } = holidaysBetween(region, from, to);
    return countWorkingDays(
      from,
      to,
      "sat-sun",
      new Set(holidays.map((holiday) => holiday.day)),
    ).working;
  };

  it.each([
    ["us", 249],
    ["gb-eng", 253],
    ["au-nsw", 252],
  ] as const)("leaves %s its working days in 2027", (region, working) =>
    expect(inYear(region)).toBe(working),
  );
});

describe("countWorkingDays", () => {
  it.each([
    ["sat-sun", 63],
    ["sun", 76],
    ["sun-2-4", 70],
    ["sun-1-3", 70],
  ] as const)("counts January to March with %s off", (weekend, working) =>
    expect(
      countWorkingDays(
        day("2027-01-01"),
        day("2027-03-31"),
        weekend,
        REPUBLIC_DAY,
      ),
    ).toMatchObject({ total: 90, holidays: 1, working }),
  );

  // The table in the article.
  it.each([
    [1, 21, 24, 26],
    [2, 20, 22, 24],
    [3, 23, 25, 27],
    [4, 22, 24, 26],
    [5, 21, 24, 26],
    [6, 22, 24, 26],
    [7, 22, 25, 27],
    [8, 22, 24, 26],
    [9, 22, 24, 26],
    [10, 21, 24, 26],
    [11, 22, 24, 26],
    [12, 23, 25, 27],
  ])("counts month %d of 2027", (month, both, alternate, sunday) => {
    const first = Date.UTC(2027, month - 1, 1) / 86_400_000;
    const last = Date.UTC(2027, month, 0) / 86_400_000;
    const counts = (["sat-sun", "sun-2-4", "sun"] as const).map(
      (weekend) => countWorkingDays(first, last, weekend, NONE).working,
    );
    expect(counts).toEqual([both, alternate, sunday]);
  });

  it("ignores a holiday on a day off", () => {
    const sunday = day("2027-01-03");
    expect(countWorkingDays(sunday, sunday, "sun", new Set([sunday]))).toEqual({
      total: 1,
      working: 0,
      weeklyOff: 1,
      holidays: 0,
    });
  });
});

describe("alternate Saturdays", () => {
  it("counts Saturdays by their place in the month", () => {
    // August 2027 begins on a Sunday, so its second Saturday is the 14th.
    const off = [7, 14, 21, 28].map((date) =>
      isWeeklyOff(day(`2027-08-${String(date).padStart(2, "0")}`), "sun-2-4"),
    );
    expect(off).toEqual([false, true, false, true]);
    expect(isWeeklyOff(day("2027-05-29"), "sun-2-4")).toBe(false);
  });
});

describe("finishDate", () => {
  it("matches the example and agrees with counting", () => {
    const from = day("2027-01-01");
    const end = finishDate(from, 30, "sat-sun", REPUBLIC_DAY);
    expect(formatLongDay(end)).toBe("Friday, 12 Feb 2027");
    expect(countWorkingDays(from, end, "sat-sun", REPUBLIC_DAY).working).toBe(
      30,
    );
    expect(formatDay(finishDate(day("2027-01-02"), 1, "sat-sun", NONE))).toBe(
      "4 Jan 2027",
    );
  });
});
