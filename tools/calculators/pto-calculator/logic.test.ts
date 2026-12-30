import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";

import {
  earnedByHours,
  earnedPerPeriod,
  growPto,
  keepUnder,
  paydayAt,
} from "./logic";

const day = (iso: string) => parseDay(iso)!;

describe("earnedPerPeriod", () => {
  it.each([
    [10, 3.08],
    [15, 4.62],
    [20, 6.15],
    [25, 7.69],
  ])("gives %d days a year out every two weeks", (days, hours) => {
    expect(earnedPerPeriod(days, 8, "two-weeks")).toBeCloseTo(hours, 2);
  });

  it("gives the other periods in the table on the page", () => {
    expect(earnedPerPeriod(15, 8, "week")).toBeCloseTo(2.31, 2);
    expect(earnedPerPeriod(15, 8, "half-month")).toBe(5);
    expect(earnedPerPeriod(15, 8, "month")).toBe(10);
  });
});

describe("earnedByHours", () => {
  it("gives an hour for every 30", () => {
    expect(earnedByHours(120, 30)).toBe(4);
  });
});

describe("keepUnder", () => {
  it("tells how much is lost at the limit", () => {
    expect(keepUnder(20, 24, 40)).toEqual({ earned: 16, lost: 4 });
    expect(keepUnder(20, 48, 40)).toEqual({ earned: 0, lost: 20 });
    expect(keepUnder(20, 24)).toEqual({ earned: 20, lost: 0 });
  });
});

describe("paydayAt", () => {
  it("steps by weeks and months", () => {
    const first = day("2027-01-31");
    expect(toIsoDate(paydayAt(first, "two-weeks", 2))).toBe("2027-02-28");
    expect(toIsoDate(paydayAt(first, "month", 1))).toBe("2027-02-28");
    expect(toIsoDate(paydayAt(first, "month", 2))).toBe("2027-03-31");
  });

  it("steps twice a month", () => {
    const dates = [0, 1, 2, 3].map((index) =>
      toIsoDate(paydayAt(day("2027-01-01"), "half-month", index)),
    );
    expect(dates).toEqual([
      "2027-01-01",
      "2027-01-16",
      "2027-02-01",
      "2027-02-16",
    ]);
  });
});

describe("growPto", () => {
  const plan = {
    start: 24,
    perPeriod: earnedPerPeriod(15, 8, "two-weeks"),
    period: "two-weeks",
    first: day("2027-01-08"),
    until: day("2027-06-30"),
  } as const;

  it("adds up to the example on the page", () => {
    const rows = growPto(plan);
    expect(rows).toHaveLength(13);
    expect(toIsoDate(rows.at(-1)!.day)).toBe("2027-06-25");
    expect(rows.at(-1)!.balance).toBeCloseTo(84);
  });

  it("stops at the limit and counts what is lost", () => {
    const rows = growPto({ ...plan, cap: 60 });
    expect(rows.at(-1)!.balance).toBe(60);
    expect(rows.reduce((sum, { lost }) => sum + lost, 0)).toBeCloseTo(24);
  });

  it("keeps a balance that is already above the limit", () => {
    expect(growPto({ ...plan, cap: 10 }).at(-1)!.balance).toBe(24);
  });

  it("gives nothing before the first payday", () => {
    expect(growPto({ ...plan, until: day("2027-01-01") })).toEqual([]);
  });
});
