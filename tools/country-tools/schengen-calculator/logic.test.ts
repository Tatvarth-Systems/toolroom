import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";

import {
  daysUsed,
  earliestEntry,
  firstOverstay,
  latestExit,
  mergeStays,
  planTrip,
  type Stay,
} from "./logic";

/** Reads a date that is known to be right. */
const day = (iso: string): number => parseDay(iso)!;

/** Builds a visit from two dates. */
const stay = (from: string, to: string): Stay => ({
  from: day(from),
  to: day(to),
});

/** Counts days one by one, as a check on the sums. */
const slowCount = (stays: readonly Stay[], on: number): number => {
  let count = 0;
  for (let at = on - 179; at <= on; at += 1)
    if (stays.some(({ from, to }) => at >= from && at <= to)) count += 1;
  return count;
};

describe("daysUsed", () => {
  it("counts the days of entry and exit", () => {
    expect(
      daysUsed([stay("2026-03-01", "2026-03-10")], day("2026-03-10")),
    ).toBe(10);
    expect(
      daysUsed([stay("2026-03-01", "2026-03-01")], day("2026-04-01")),
    ).toBe(1);
  });

  it("drops days that are 180 days back, across a new year", () => {
    const visit = [stay("2026-10-01", "2026-10-10")];
    const last = day("2026-10-01") + 179;
    expect(daysUsed(visit, last)).toBe(10);
    expect(daysUsed(visit, last + 1)).toBe(9);
  });

  it("agrees with counting day by day", () => {
    const visits = mergeStays([
      stay("2026-01-05", "2026-02-20"),
      stay("2026-02-20", "2026-03-01"),
      stay("2026-06-10", "2026-07-30"),
      stay("2026-11-15", "2027-01-12"),
    ]);
    for (let at = day("2026-01-01"); at < day("2027-09-01"); at += 1)
      expect(daysUsed(visits, at)).toBe(slowCount(visits, at));
  });
});

describe("mergeStays", () => {
  it("counts a day of leaving and coming back once", () => {
    const merged = mergeStays([
      stay("2026-05-10", "2026-05-20"),
      stay("2026-05-01", "2026-05-10"),
    ]);
    expect(merged).toEqual([stay("2026-05-01", "2026-05-20")]);
  });

  it("leaves out visits that end before they start", () => {
    expect(mergeStays([stay("2026-05-10", "2026-05-01")])).toEqual([]);
  });
});

describe("latestExit", () => {
  it("gives 90 days to someone who hasn't been there", () => {
    expect(latestExit([], day("2027-01-01"))).toBe(day("2027-03-31"));
  });

  it("lets old days drop out during the stay", () => {
    // 60 days used, so 30 are left on arrival, but the old ones start to drop out on 28 August.
    const past = [stay("2026-03-01", "2026-04-29")];
    const entry = day("2026-08-01");
    expect(planTrip(past, entry)).toMatchObject({ used: 60, left: 30 });
    expect(latestExit(past, entry)).toBe(entry + 89);
  });

  it("never allows a day over the limit, and always stops at it", () => {
    const past = mergeStays([
      stay("2026-02-10", "2026-03-15"),
      stay("2026-05-01", "2026-06-05"),
    ]);
    for (let entry = day("2026-06-06"); entry < day("2027-02-01"); entry += 1) {
      const last = latestExit(past, entry);
      if (last === undefined) {
        expect(daysUsed(past, entry)).toBeGreaterThanOrEqual(90);
        continue;
      }
      const trip = (to: number) => mergeStays([...past, { from: entry, to }]);
      expect(firstOverstay(trip(last))).toBeUndefined();
      expect(firstOverstay(trip(last + 1))).toBe(last + 1);
    }
  });
});

describe("planTrip", () => {
  it("finds the first day to come back after 90 days in a row", () => {
    const past = [stay("2026-07-01", "2026-09-28")];
    expect(daysUsed(past, day("2026-09-28"))).toBe(90);
    const plan = planTrip(past, day("2026-10-10"));
    expect(plan.latest).toBeUndefined();
    expect(toIsoDate(plan.earliest!)).toBe("2026-12-28");
    expect(earliestEntry(past, day("2026-10-10"))).toBe(plan.earliest);
  });

  it("points at an overstay in the visits", () => {
    const plan = planTrip(
      [stay("2026-07-01", "2026-09-30")],
      day("2027-06-01"),
    );
    expect(toIsoDate(plan.overstay!)).toBe("2026-09-29");
  });
});

describe("the example in the text", () => {
  /** Reads a date that is known to be right. */
  const on = (iso: string) => parseDay(iso)!;

  it("lets the traveller stay 60 days although 29 are left", () => {
    const plan = planTrip(
      [
        { from: on("2027-03-01"), to: on("2027-03-31") },
        { from: on("2027-06-01"), to: on("2027-06-30") },
      ],
      on("2027-08-01"),
    );
    expect(plan).toMatchObject({
      used: 61,
      left: 29,
      longest: 60,
      latest: on("2027-09-29"),
    });
  });
});
