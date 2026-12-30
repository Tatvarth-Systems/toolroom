import { describe, expect, it } from "vitest";

import {
  countStates,
  findStretches,
  judge,
  readPotential,
  readSurvey,
} from "./logic";

const LIMITS = { protect: -850, over: -1200, cell: 0 };

describe("reading a survey", () => {
  it("reads volts and millivolts with or without a sign", () => {
    expect(readPotential("-1.02")).toBe(-1020);
    expect(readPotential("1.02 V")).toBe(-1020);
    expect(readPotential("−950 mV")).toBe(-950);
    expect(readPotential("1020")).toBe(-1020);
    expect(readPotential("NA")).toBeUndefined();
    expect(readPotential("")).toBeUndefined();
  });

  it("finds columns by their headings, in any order and below a title", () => {
    const { readings, skipped } = readSurvey(
      "Quarterly readings\t\t\t\nTLP no.\tPSP OFF (V)\tPSP ON (V)\tChainage (km)\n1\t-0.95\t-1.20\t1.000\n2\t-0.80\t-1.10\t0+500\n3\tdamaged\t\t2.0",
    );
    expect(readings).toEqual([
      { km: 0.5, on: -1100, off: -800, natural: undefined },
      { km: 1, on: -1200, off: -950, natural: undefined },
    ]);
    expect(skipped).toBe(1);
  });

  it("takes a plain potential column as ON, and columns without headings in order", () => {
    expect(readSurvey("km,PSP (mV)\n1,-900").readings[0].on).toBe(-900);
    expect(readSurvey("1.5\t-1100\t-900\t-550").readings[0]).toEqual({
      km: 1.5,
      on: -1100,
      off: -900,
      natural: -550,
    });
    expect(readSurvey("hello").problem).toBeTruthy();
    expect(readSurvey("").problem).toBeUndefined();
  });
});

describe("judging points", () => {
  it("uses the OFF potential when there is one", () => {
    expect(judge({ km: 0, on: -1100, off: -850 }, LIMITS).state).toBe("good");
    expect(judge({ km: 0, on: -1100, off: -849 }, LIMITS).state).toBe("under");
    expect(judge({ km: 0, on: -1500, off: -1201 }, LIMITS).state).toBe("over");
    expect(judge({ km: 0, off: -700, natural: -600 }, LIMITS).state).toBe(
      "shift",
    );
    expect(judge({ km: 0, off: -699, natural: -600 }, LIMITS).state).toBe(
      "under",
    );
  });

  it("never calls a point protected by its ON reading alone", () => {
    expect(judge({ km: 0, on: -1300 }, LIMITS).state).toBe("unknown");
    expect(judge({ km: 0, on: -800 }, LIMITS).state).toBe("under");
  });

  it("turns other reference cells as 49 CFR 192 Appendix D does", () => {
    expect(judge({ km: 0, off: -800 }, { ...LIMITS, cell: -50 }).state).toBe(
      "good",
    );
    expect(judge({ km: 0, off: -780 }, { ...LIMITS, cell: -70 }).off).toBe(
      -850,
    );
  });

  it("joins neighbours into stretches and counts", () => {
    const points = [-900, -800, -780, -900, -1250, -820].map((off, km) =>
      judge({ km, on: km === 5 ? -700 : -1300, off }, LIMITS),
    );
    expect(findStretches(points)).toEqual([
      { state: "under", from: 1, to: 2, points: 2, worst: -780 },
      { state: "over", from: 4, to: 4, points: 1, worst: -1250 },
      { state: "under", from: 5, to: 5, points: 1, worst: -820 },
    ]);
    expect(countStates(points)).toMatchObject({
      good: 2,
      under: 3,
      over: 1,
      odd: 1,
    });
  });
});
