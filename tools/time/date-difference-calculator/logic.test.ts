import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";

import { gapText } from "../_kit/calendar";
import { dateDifference } from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

describe("dateDifference", () => {
  const from = day("2027-01-15");
  const to = day("2027-06-30");

  it("matches the table in the article", () => {
    const answer = dateDifference(from, to, false);
    expect(answer).toMatchObject({
      days: 166,
      weeks: 23,
      extraDays: 5,
      weekdays: 118,
      swapped: false,
    });
    expect(gapText(answer.gap)).toBe("5 months 15 days");
    expect(dateDifference(from, to, true).days).toBe(167);
  });

  it("takes the dates in either order", () => {
    expect(dateDifference(to, from, false)).toEqual({
      ...dateDifference(from, to, false),
      swapped: true,
    });
  });

  it("handles one day and leap years", () => {
    expect(dateDifference(from, from, false).days).toBe(0);
    expect(dateDifference(from, from, true).days).toBe(1);
    expect(
      dateDifference(day("2027-01-01"), day("2027-12-31"), false).days,
    ).toBe(364);
    expect(
      dateDifference(day("2028-01-01"), day("2028-12-31"), false).days,
    ).toBe(365);
  });

  it("backs the note on months and days", () => {
    expect(
      dateDifference(day("2027-02-01"), day("2027-05-01"), false).days,
    ).toBe(89);
    expect(formatDay(day("2027-02-01") + 90)).toBe("2 May 2027");
  });
});
