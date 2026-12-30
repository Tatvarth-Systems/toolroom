import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";

import { content } from "./content";
import { presenceTest, testVisits, type Visit } from "./logic";

/** Builds a visit. */
const visit = (from: string, to: string): Visit => ({
  from: parseDay(from)!,
  to: parseDay(to)!,
});

describe("presenceTest", () => {
  it("agrees with the IRS example of 120 days in each year", () => {
    expect(presenceTest([120, 120, 120])).toMatchObject({
      counted: 180,
      meets: false,
      mostDays: 122,
    });
  });

  it("is met at exactly 183, without rounding", () => {
    expect(presenceTest([122, 122, 122])).toMatchObject({
      counted: 183,
      meets: true,
      closerConnection: true,
    });
    expect(presenceTest([122, 122, 121]).meets).toBe(false);
    expect(presenceTest([183, 0, 0])).toMatchObject({
      meets: true,
      closerConnection: false,
    });
  });

  it("needs 31 days in the year itself", () => {
    expect(presenceTest([30, 365, 365])).toMatchObject({
      meets: false,
      tooFewThisYear: true,
    });
    expect(presenceTest([31, 365, 365]).meets).toBe(true);
  });

  it("gives the most days that stay clear of the test, as in the text", () => {
    for (const [before, earlier, most] of content.sections[0].table!.rows) {
      const older = [Number(before), Number(earlier)] as const;
      expect(presenceTest([0, ...older]).mostDays).toBe(Number(most));
      expect(presenceTest([Number(most), ...older]).meets).toBe(false);
      expect(presenceTest([Number(most) + 1, ...older]).meets).toBe(true);
    }
  });
});

describe("testVisits", () => {
  it("counts both end days, joins overlaps and splits at New Year", () => {
    const result = testVisits(
      [
        visit("2025-12-30", "2026-01-02"),
        visit("2026-01-02", "2026-01-05"),
        visit("2026-03-01", "2026-03-01"),
      ],
      2026,
    );
    expect(result.days).toEqual([6, 2, 0]);
    expect(result.metOn).toBeUndefined();
  });

  it("finds the day on which the test was met", () => {
    const result = testVisits([visit("2026-01-01", "2026-12-31")], 2026);
    expect(toIsoDate(result.metOn!)).toBe("2026-07-02");
    expect(toIsoDate(result.firstDay!)).toBe("2026-01-01");
  });

  it("counts 92 days from October 1, as in the text", () => {
    const result = testVisits([visit("2026-10-01", "2026-12-31")], 2026);
    expect(result.days[0]).toBe(92);
    expect(result.meets).toBe(false);
  });
});
