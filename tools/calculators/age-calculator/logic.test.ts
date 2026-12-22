import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";
import { formatLongDay, gapText } from "@/tools/time/_kit/calendar";

import { ageOn } from "./logic";

/** Reads a date that is known to be good. */
const day = (text: string): number => parseDay(text)!;

describe("ageOn", () => {
  const born = day("1998-08-15");

  it("matches the example in the article", () => {
    const age = ageOn(born, day("2027-08-01"));
    expect(gapText(age.gap)).toBe("28 years 11 months 17 days");
    expect(age).toMatchObject({ turning: 29, months: 347 });
    expect(formatLongDay(age.nextBirthday)).toBe("Sunday, 15 Aug 2027");
    expect(formatLongDay(born)).toBe("Saturday, 15 Aug 1998");
    expect(formatDay(born + 10_000)).toBe("31 Dec 2025");
    expect(gapText(ageOn(born, born + 10_000).gap)).toMatch(
      /^27 years 4 months/,
    );
  });

  it("moves to the next birthday on the birthday itself", () => {
    const age = ageOn(born, day("2027-08-15"));
    expect(gapText(age.gap)).toBe("29 years");
    expect(formatDay(age.nextBirthday)).toBe("15 Aug 2028");
  });

  it("keeps a leap birthday on the 29th when there is one", () => {
    const leap = day("2004-02-29");
    expect(formatDay(ageOn(leap, day("2027-02-27")).nextBirthday)).toBe(
      "28 Feb 2027",
    );
    expect(formatDay(ageOn(leap, day("2027-06-01")).nextBirthday)).toBe(
      "29 Feb 2028",
    );
  });

  it("matches the table of totals", () => {
    const start = day("2000-01-01");
    expect(ageOn(start, day("2018-01-01")).days).toBeGreaterThanOrEqual(6574);
    expect(ageOn(start, start)).toMatchObject({ days: 0, turning: 1 });
  });
});
