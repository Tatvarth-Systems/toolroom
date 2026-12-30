import { describe, expect, it } from "vitest";

import {
  convertPoints,
  readPoints,
  readTime,
  trackPig,
  travelMinutes,
  writeTime,
} from "./logic";

const LIQUID = {
  diameter: 457,
  wall: 7.1,
  slip: 0,
  fluid: "liquid",
  flow: 550,
} as const;

describe("points and times", () => {
  it("read chainage and time, over midnight too", () => {
    const { points, errors } = readPoints("0\n10, 23:30\n20 00:45\n30", 1320);
    expect(errors).toEqual([]);
    expect(points.map(({ passed }) => passed)).toEqual([
      undefined,
      1410,
      1485,
      undefined,
    ]);
    expect(writeTime(1485)).toBe("00:45 (+1 d)");
    expect(readTime("24:00")).toBeUndefined();
  });

  it("may run down the chainage but not back and forth", () => {
    expect(readPoints("85\n40\n0", 0).errors).toEqual([]);
    expect(readPoints("0\n40\n20", 0).errors).toHaveLength(1);
    expect(
      readPoints("0\nvalve\n5, noon", 0).errors.map(({ line }) => line),
    ).toEqual([2, 3]);
  });
});

it("changes between kilometres and mileposts", () => {
  const miles = convertPoints("0.000\n16.093, 11:15\nx", "bar", "us");
  expect(miles).toBe("0.000\n10.000, 11:15\nx");
  expect(readPoints("0\n10", 0, 1.609344).points[1].km).toBeCloseTo(
    16.09344,
    9,
  );
  expect(convertPoints("5", "bar", "kgf")).toBe("5");
});

describe("the timetable", () => {
  const points = [{ km: 0 }, { km: 40 }, { km: 80 }];

  it("follows flow ÷ area", () => {
    const minutes = travelMinutes(LIQUID, 80)!;
    // π ÷ 4 × 0.4428² × 80,000 ÷ 550 = 22.399 hours.
    expect(minutes(1) / 60).toBeCloseTo(22.399, 2);
    expect(travelMinutes({ ...LIQUID, slip: 0.5 }, 80)!(1)).toBeCloseTo(
      2 * minutes(1),
      6,
    );
    const { passings } = trackPig(points, 360, minutes);
    expect(passings[1].time - 360).toBeCloseTo(minutes(0.5), 6);
    expect(passings[2].speed).toBeCloseTo(0.992, 3);
  });

  it("corrects what is ahead by what was seen", () => {
    const minutes = travelMinutes(LIQUID, 80)!;
    const slow = 360 + minutes(0.5) * 1.2;
    const { passings, pace } = trackPig(
      [{ km: 0 }, { km: 20 }, { km: 40, passed: slow }, { km: 80 }],
      360,
      minutes,
    );
    expect(pace).toBeCloseTo(1.2, 9);
    expect(passings[3].time).toBeCloseTo(360 + minutes(1) * 1.2, 6);
    expect(passings[1].time).toBeCloseTo((360 + slow) / 2, 6);
  });

  it("speeds up in gas as the pressure falls", () => {
    const run = {
      diameter: 610,
      wall: 9.5,
      slip: 0,
      fluid: "gas",
      flow: 8e6,
      from: 80,
      to: 40,
      celsius: 25,
      gravity: 0.6,
    } as const;
    const minutes = travelMinutes(run, 100)!;
    expect(minutes(0.5)).toBeGreaterThan(minutes(1) / 2);
    // Adds up the way in small steps, as a check of the integral.
    const step = 1e-4;
    const early =
      (minutes(step) - minutes(0)) / (minutes(1) - minutes(1 - step));
    expect(early).toBeCloseTo((80 + 1.01325) / (40 + 1.01325), 2);
    const level = travelMinutes({ ...run, to: 80 }, 100)!;
    expect(level(0.5)).toBeCloseTo(level(1) / 2, 6);
  });
});
