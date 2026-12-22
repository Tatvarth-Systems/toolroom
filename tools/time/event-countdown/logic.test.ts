import { describe, expect, it } from "vitest";

import { fromWallTime } from "../unix-timestamp-converter/logic";
import { readEvent, splitSeconds, writeEvent } from "./logic";

const LAUNCH = {
  name: "Launch & party #1, 50% off",
  date: "2027-01-13",
  time: "09:00",
  zone: "America/New_York",
};

describe("events in a link", () => {
  it("come back as they were written", () =>
    expect(readEvent(writeEvent(LAUNCH))).toEqual(LAUNCH));

  it("are refused when a part is wrong", () => {
    for (const wrong of [
      { date: "2027-02-30" },
      { time: "25:00" },
      { zone: "Mars/Base" },
    ])
      expect(readEvent(writeEvent({ ...LAUNCH, ...wrong }))).toBeUndefined();
    expect(readEvent("faq")).toBeUndefined();
    expect(
      readEvent(writeEvent({ ...LAUNCH, name: "x".repeat(500) }))?.name,
    ).toHaveLength(60);
  });
});

describe("splitSeconds", () => {
  // The table in the article, counted from 6:00 pm on Monday, 11 January 2027.
  it.each([
    ["2027-01-12", "09:00", 0, 15],
    ["2027-01-14", "09:00", 2, 15],
    ["2027-01-18", "18:00", 7, 0],
  ])("to %s at %s", (date, time, days, hours) => {
    const from = fromWallTime("2027-01-11", "18:00", "Asia/Kolkata")!.ms;
    const to = fromWallTime(date, time, "Asia/Kolkata")!.ms;
    expect(splitSeconds((to - from) / 1000)).toEqual({
      days,
      hours,
      minutes: 0,
      seconds: 0,
    });
  });
});
