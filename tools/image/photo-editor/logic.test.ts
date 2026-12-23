import { describe, expect, it } from "vitest";

import { LOOKS, PLAIN_TONE } from "../_kit/tone";
import {
  lookOf,
  mirrorEdit,
  toPixels,
  toShares,
  turnEdit,
  UNTOUCHED,
} from "./logic";

const area = { x: 0.1, y: 0.2, width: 0.3, height: 0.4 };

describe("photo edits", () => {
  it("turn the marked area with the photo", () => {
    const right = turnEdit({ ...UNTOUCHED, area }, 1);
    expect(right.turn.quarters).toBe(1);
    expect(right.area!.x).toBeCloseTo(0.4);
    expect(right.area!.y).toBeCloseTo(0.1);
    expect(right.area!.width).toBeCloseTo(0.4);
    const back = turnEdit(right, -1);
    expect(back.turn).toEqual(UNTOUCHED.turn);
    expect(back.area!.x).toBeCloseTo(area.x);
    expect(back.area!.y).toBeCloseTo(area.y);
  });

  it("mirror the marked area and the tilt", () => {
    const mirrored = mirrorEdit({ ...UNTOUCHED, tilt: 5, area });
    expect(mirrored.tilt).toBe(-5);
    expect(mirrored.area!.x).toBeCloseTo(0.6);
    expect(mirrorEdit(UNTOUCHED).area).toBeUndefined();
  });

  it("go from shares to pixels and back", () => {
    const size = { width: 400, height: 200 };
    expect(toPixels(area, size)).toEqual({
      x: 40,
      y: 40,
      width: 120,
      height: 80,
    });
    expect(toPixels(undefined, size).width).toBe(400);
    expect(toShares(toPixels(area, size), size)).toEqual(area);
  });

  it("know which look the sliders match", () => {
    expect(lookOf(PLAIN_TONE)).toBe("Original");
    for (const { name, tone } of LOOKS)
      expect(lookOf({ ...PLAIN_TONE, ...tone })).toBe(name);
    expect(lookOf({ ...PLAIN_TONE, brightness: 3 })).toBeUndefined();
  });
});
