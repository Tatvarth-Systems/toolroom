import { describe, expect, it } from "vitest";

import {
  describeDistance,
  fromWallTime,
  guessUnit,
  readMoment,
  toIsoInZone,
  toMilliseconds,
  toTimestamp,
  zoneOffset,
} from "./logic";

/** Reads input that must be valid and returns its ISO date in UTC. */
const iso = (
  input: string,
  unit: Parameters<typeof readMoment>[1] = "auto",
) => {
  const result = readMoment(input, unit);
  return result.ok
    ? new Date(toMilliseconds(result.value)).toISOString()
    : result.error;
};

describe("readMoment", () => {
  it("recognises every unit, as in the table on the page", () => {
    expect(guessUnit(10)).toBe("s");
    const expected = "2023-11-14T22:13:20.000Z";
    expect(iso("1700000000")).toBe(expected);
    expect(iso("1700000000000")).toBe(expected);
    expect(iso("1700000000000000")).toBe(expected);
    expect(iso("1700000000000000000")).toBe(expected);
  });

  it("reads zero, negatives, fractions, separators and a chosen unit", () => {
    expect(iso("0")).toBe("1970-01-01T00:00:00.000Z");
    expect(iso("-1")).toBe("1969-12-31T23:59:59.000Z");
    expect(iso("1700000000.25")).toBe("2023-11-14T22:13:20.250Z");
    expect(iso("-0.5")).toBe("1969-12-31T23:59:59.500Z");
    expect(iso(" 1,700,000,000 ")).toBe("2023-11-14T22:13:20.000Z");
    expect(iso("1000", "ms")).toBe("1970-01-01T00:00:01.000Z");
    expect(iso("2147483647")).toBe("2038-01-19T03:14:07.000Z");
  });

  it("reads dates", () => {
    expect(iso("2026-01-31T10:30:00Z")).toBe("2026-01-31T10:30:00.000Z");
    expect(iso("2026-01-31T16:00:00+05:30")).toBe("2026-01-31T10:30:00.000Z");
    expect(iso("Sat, 31 Jan 2026 10:30:00 GMT")).toBe(
      "2026-01-31T10:30:00.000Z",
    );
  });

  it("explains input it can't use", () => {
    expect(iso("hello world")).toContain("can't be read");
    expect(iso("2026-02-30T10:00:00Z")).toContain("can't be read");
    expect(iso("12/13")).toContain("Enter a timestamp");
    expect(iso("9".repeat(28), "s")).toContain("further away");
  });
});

it("keeps nanoseconds exact and rounds down before 1970", () => {
  const moment = readMoment("1700000000123456789", "auto");
  if (!moment.ok) throw new Error(moment.error);
  expect(toTimestamp(moment.value, "ns")).toBe("1700000000123456789");
  expect(toTimestamp(moment.value, "us")).toBe("1700000000123456");
  expect(toTimestamp(moment.value, "s")).toBe("1700000000");
  expect(toTimestamp({ nanoseconds: BigInt(-1) }, "s")).toBe("-1");
});

describe("time zones", () => {
  it("writes ISO dates with the zone's offset", () => {
    const ms = Date.UTC(2026, 0, 31, 10, 30);
    expect(toIsoInZone(ms, "Asia/Kolkata")).toBe("2026-01-31T16:00:00+05:30");
    expect(toIsoInZone(ms, "America/New_York")).toBe(
      "2026-01-31T05:30:00-05:00",
    );
    expect(toIsoInZone(ms + 5, "UTC")).toBe("2026-01-31T10:30:00.005Z");
    expect(zoneOffset(-1, "UTC")).toBe(0);
  });

  it("finds the moment behind a clock time", () => {
    expect(fromWallTime("2026-01-31", "16:00", "Asia/Kolkata")).toEqual({
      ms: Date.UTC(2026, 0, 31, 10, 30),
      note: undefined,
    });
    expect(fromWallTime("2026-02-30", "16:00", "UTC")).toBeUndefined();
    expect(fromWallTime("", "", "UTC")).toBeUndefined();
  });

  it("handles clocks going forward and back in New York", () => {
    // 8 March 2026: 02:00 to 03:00 doesn't exist. 1 November 2026: 01:00 to 02:00 happens twice.
    const skipped = fromWallTime("2026-03-08", "02:30", "America/New_York");
    expect(skipped).toEqual({
      ms: Date.UTC(2026, 2, 8, 7, 30),
      note: "skipped",
    });
    expect(fromWallTime("2026-11-01", "01:30", "America/New_York")).toEqual({
      ms: Date.UTC(2026, 10, 1, 5, 30),
      note: "twice",
    });
    expect(
      fromWallTime("2026-03-08", "03:30", "America/New_York")?.note,
    ).toBeUndefined();
  });
});

it("describes the distance from now", () => {
  expect(describeDistance(0, 0)).toBe("now");
  expect(describeDistance(-86_400_000 * 3, 0)).toBe("3 days ago");
  expect(describeDistance(7_200_000, 0)).toBe("in 2 hours");
});
