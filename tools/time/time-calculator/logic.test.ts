import { describe, expect, it } from "vitest";

import {
  clockOf,
  moveClock,
  readDuration,
  readTimes,
  timeBetween,
  timeOfDay,
  wordsOf,
} from "./logic";

const at = (hours: number, minutes = 0) => hours * 3600 + minutes * 60;

describe("readDuration", () => {
  it.each([
    ["1:30", 5400],
    ["1:30:15", 5415],
    ["1h 30m", 5400],
    ["1h30m", 5400],
    ["1 hour and 5 minutes", 3900],
    ["45 min", 2700],
    ["90 s", 90],
    ["1.5 hours", 5400],
    ["1,5", 5400],
    [".5h", 1800],
    ["2 days", 172_800],
    ["2 hrs, 10 mins", 7800],
  ])("reads %j", (text, seconds) => {
    expect(readDuration(text)).toBe(seconds);
  });

  it("reads colon times as minutes when asked", () => {
    expect(readDuration("3:45", "minutes")).toBe(225);
    expect(readDuration("1:03:45", "minutes")).toBe(3825);
    expect(readDuration("4", "minutes")).toBe(240);
  });

  it.each(["", "abc", "1:75", "1:30:99", "5 weeks", "1h x", "-3", "1:2:3:4"])(
    "refuses %j",
    (text) => {
      expect(readDuration(text)).toBeUndefined();
    },
  );
});

describe("readTimes", () => {
  it("takes lines away that start with a minus, and keeps line numbers", () => {
    expect(readTimes("8:15\n\n- 0:45\nlunch", "hours")).toEqual([
      { line: 1, text: "8:15", seconds: 29_700 },
      { line: 3, text: "- 0:45", seconds: -2700 },
      { line: 4, text: "lunch", seconds: undefined },
    ]);
  });

  it("adds up to the examples on the page", () => {
    const total = (text: string, colon: "hours" | "minutes" = "hours") =>
      readTimes(text, colon).reduce((sum, { seconds }) => sum + seconds!, 0);
    expect(wordsOf(total("2:45\n1h 50m\n35 min\n-0:20"))).toBe("4 h 50 min");
    expect(clockOf(total("3:45\n4:20\n2:58", "minutes"))).toBe("00:11:03");
  });
});

describe("writing times", () => {
  it("writes words and clock form", () => {
    expect(wordsOf(93_930)).toBe("26 h 5 min 30 s");
    expect(clockOf(93_930)).toBe("26:05:30");
    expect(wordsOf(0)).toBe("0 min");
    expect(clockOf(-5400)).toBe("−01:30:00");
  });

  it("writes the time of day", () => {
    expect(timeOfDay(at(17, 40))).toBe("5:40 PM (17:40)");
    expect(timeOfDay(0)).toBe("12:00 AM (00:00)");
    expect(timeOfDay(at(12) + 5)).toBe("12:00:05 PM (12:00:05)");
  });
});

describe("times of day", () => {
  it("moves over midnight both ways", () => {
    expect(moveClock(at(21, 30), at(9, 45))).toEqual({
      time: at(7, 15),
      days: 1,
    });
    expect(moveClock(at(1), -at(2))).toEqual({ time: at(23), days: -1 });
    expect(moveClock(at(8), at(48))).toEqual({ time: at(8), days: 2 });
  });

  it("finds the time between two times", () => {
    expect(timeBetween(at(9, 15), at(17, 40))).toBe(at(8, 25));
    expect(timeBetween(at(22), at(6))).toBe(at(8));
  });
});
