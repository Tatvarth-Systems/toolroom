import { describe, expect, it } from "vitest";

import {
  curveCss,
  CURVES,
  curveValue,
  extremes,
  moveHandle,
  progressAt,
  readCurve,
  writeCurve,
  type Curve,
} from "./logic";

/** Finds a ready-made curve. */
const named = (name: string): Curve =>
  CURVES.find((entry) => entry.name === name)!.curve;

describe("progressAt", () => {
  it("follows a straight line exactly", () => {
    for (const time of [0, 0.1, 0.5, 0.9, 1])
      expect(progressAt([0.25, 0.25, 0.75, 0.75], time)).toBeCloseTo(time, 6);
  });

  it("knows the curves built into CSS", () => {
    expect(progressAt(named("ease"), 0.5)).toBeCloseTo(0.8024, 3);
    expect(progressAt(named("ease-in"), 0.5)).toBeCloseTo(0.3153, 3);
    expect(progressAt(named("ease-out"), 0.5)).toBeCloseTo(0.6847, 3);
    expect(progressAt(named("ease-in-out"), 0.5)).toBeCloseTo(0.5, 6);
  });
});

describe("extremes", () => {
  it("sees curves that leave the range", () => {
    expect(extremes(named("ease"))).toEqual({ low: 0, high: 1 });
    expect(extremes(named("Overshoot")).high).toBeGreaterThan(1.02);
    expect(extremes(named("Wind up")).low).toBeLessThan(-0.02);
  });
});

describe("curves as text", () => {
  it("writes CSS", () => {
    expect(curveCss([0.16, 1, 0.3, 1], 400)).toBe(
      "transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1);",
    );
  });

  it("reads back every ready-made curve", () => {
    for (const { curve } of CURVES) {
      expect(readCurve(writeCurve(curve))).toEqual(curve);
      expect(readCurve(`ease: ${curveValue(curve)};`)).toEqual(curve);
    }
    expect(readCurve(".4, 0, .2, 1")).toEqual([0.4, 0, 0.2, 1]);
  });

  it("refuses what CSS refuses", () => {
    for (const text of [
      "",
      "1,2,3",
      "1.2,0,0,1",
      "a,b,c,d",
      "0,9,0,1",
      "0,,0,1",
    ])
      expect(readCurve(text)).toBeUndefined();
  });
});

describe("moveHandle", () => {
  it("keeps time between 0 and 1 but lets progress leave", () => {
    expect(moveHandle([0, 0, 1, 1], 0, -0.5, 1.4)).toEqual([0, 1.4, 1, 1]);
    expect(moveHandle([0, 0, 1, 1], 1, 0.333, 9)).toEqual([0, 0, 0.33, 1.6]);
  });
});
