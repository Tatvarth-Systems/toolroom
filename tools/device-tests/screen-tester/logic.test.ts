import { describe, expect, it } from "vitest";

import {
  fieldsBetween,
  refreshRate,
  SCENES,
  stepScene,
  touchFields,
} from "./logic";

describe("pictures", () => {
  it("go round in both directions", () => {
    expect(stepScene(SCENES.length - 1, 1)).toBe(0);
    expect(stepScene(0, -1)).toBe(SCENES.length - 1);
  });
});

describe("refresh rate", () => {
  /** Lists the times of frames at a rate. */
  const frames = (rate: number, count = 90) =>
    Array.from({ length: count }, (_, index) => (index * 1000) / rate);
  it("rounds to the usual rates", () => {
    expect(refreshRate(frames(59.94))).toBe(60);
    expect(refreshRate(frames(143.9))).toBe(144);
    expect(refreshRate(frames(200))).toBe(200);
  });
  it("needs enough frames", () =>
    expect(refreshRate(frames(60, 10))).toBeUndefined());
});

describe("touch fields", () => {
  const size = { width: 440, height: 880 };
  it("are about as large as a fingertip", () =>
    expect(touchFields(440, 880)).toEqual({ columns: 10, rows: 20 }));
  it("leaves none out in a quick swipe", () =>
    expect(fieldsBetween([5, 5], [435, 5], size)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
    ]));
  it("marks one field for a tap and none outside", () => {
    expect(fieldsBetween([439, 879], [439, 879], size)).toEqual([199]);
    expect(fieldsBetween([441, 5], [441, 5], size)).toEqual([]);
  });
});

describe("examples on the page", () => {
  it("has the number of dots right", () =>
    expect((1920 * 1080).toLocaleString("en-US")).toBe("2,073,600"));
});
