import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";

import { formatLongDay } from "../_kit/calendar";
import { moveDate } from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

describe("moveDate", () => {
  const start = day("2027-01-01");

  // The table in the article.
  it.each([
    [30, "Sunday, 31 Jan 2027", "Wednesday, 2 Dec 2026"],
    [45, "Monday, 15 Feb 2027", "Tuesday, 17 Nov 2026"],
    [60, "Tuesday, 2 Mar 2027", "Monday, 2 Nov 2026"],
    [90, "Thursday, 1 Apr 2027", "Saturday, 3 Oct 2026"],
    [180, "Wednesday, 30 Jun 2027", "Sunday, 5 Jul 2026"],
  ])("moves by %d days", (days, after, before) => {
    expect(formatLongDay(moveDate(start, days, "days"))).toBe(after);
    expect(formatLongDay(moveDate(start, -days, "days"))).toBe(before);
  });

  it("moves by months and years, stopping at short months", () => {
    expect(formatDay(moveDate(start, 2, "months"))).toBe("1 Mar 2027");
    expect(formatDay(moveDate(day("2027-01-31"), 1, "months"))).toBe(
      "28 Feb 2027",
    );
    expect(formatDay(moveDate(day("2028-01-31"), 1, "months"))).toBe(
      "29 Feb 2028",
    );
    expect(formatDay(moveDate(day("2028-02-29"), 1, "years"))).toBe(
      "28 Feb 2029",
    );
    expect(moveDate(start, 2, "weeks")).toBe(start + 14);
  });

  it("skips weekends in both directions", () => {
    expect(formatLongDay(moveDate(start, 10, "weekdays"))).toBe(
      "Friday, 15 Jan 2027",
    );
    expect(formatLongDay(moveDate(start, 1, "weekdays"))).toBe(
      "Monday, 4 Jan 2027",
    );
    expect(formatLongDay(moveDate(day("2027-01-03"), -1, "weekdays"))).toBe(
      "Friday, 1 Jan 2027",
    );
    expect(moveDate(day("2027-01-03"), 0, "weekdays")).toBe(day("2027-01-03"));
  });
});
