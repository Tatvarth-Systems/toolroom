import { describe, expect, it } from "vitest";

import {
  addUp,
  hoursText,
  minutesWorked,
  parseTime,
  type Overtime,
} from "./logic";

/** Works out a shift from two times and a break. */
const shift = (start: string, finish: string, rest = 0): number =>
  minutesWorked({ start: parseTime(start)!, finish: parseTime(finish)!, rest });

const WEEK = [
  shift("09:30", "18:00", 45),
  shift("09:15", "18:30", 45),
  shift("10:00", "17:30", 30),
];
const NO_OVERTIME: Overtime = { per: "none", after: 0, rate: 1 };

describe("minutesWorked", () => {
  it("matches the days in the article", () => {
    expect(WEEK.map(hoursText)).toEqual(["7 h 45 min", "8 h 30 min", "7 h"]);
    expect(hoursText(shift("09:00", "17:30", 30))).toBe("8 h");
  });

  it("runs past midnight", () => {
    expect(shift("22:00", "06:00")).toBe(480);
    expect(shift("22:00", "06:00", 30)).toBe(450);
    expect(shift("09:00", "09:00")).toBe(0);
    expect(shift("09:00", "10:00", 90)).toBeLessThan(0);
  });
});

describe("addUp", () => {
  it("totals hours and pay", () => {
    const answer = addUp(WEEK, 200, NO_OVERTIME);
    expect(hoursText(answer.total)).toBe("23 h 15 min");
    expect(answer.pay).toBeCloseTo(4650, 8);
  });

  it("pays overtime by the day or in total", () => {
    const daily = addUp(WEEK, 200, { per: "day", after: 480, rate: 2 });
    expect(daily.overtime).toBe(30);
    expect(daily.pay).toBeCloseTo(4750, 8);
    const weekly = addUp(WEEK, 100, { per: "week", after: 1200, rate: 1.5 });
    expect(weekly).toMatchObject({ ordinary: 1200, overtime: 195 });
    expect(weekly.pay).toBeCloseTo(2000 + 3.25 * 150, 8);
  });
});

describe("parseTime", () => {
  it("reads only real times", () => {
    expect(parseTime("23:59")).toBe(1439);
    expect(parseTime("24:00")).toBeUndefined();
    expect(parseTime("")).toBeUndefined();
  });

  it("writes short times", () =>
    expect([0, 5, 60].map(hoursText)).toEqual(["0 h", "5 min", "1 h"]));
});
