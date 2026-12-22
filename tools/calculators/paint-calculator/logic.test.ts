import { describe, expect, it } from "vitest";

import { roundTo } from "@/lib/money";

import { METRES_PER_FOOT, SQ_M_PER_SQ_FT } from "../_kit/room";
import { paintNeeded, pickTins, roomArea } from "./logic";

/** Measures a room given in feet with 10 ft walls, one door and one window, in square feet. */
const roomInFeet = (length: number, width: number, ceiling: boolean): number =>
  roomArea(
    length * METRES_PER_FOOT,
    width * METRES_PER_FOOT,
    10 * METRES_PER_FOOT,
    1,
    1,
    ceiling,
  ).total / SQ_M_PER_SQ_FT;

describe("paint for a room", () => {
  // The table in the article.
  it.each([
    [8, 6, 4.1, 4.9],
    [10, 10, 6.1, 7.7],
    [12, 10, 6.7, 8.7],
    [15, 12, 8.4, 11.4],
  ])("%d × %d ft", (length, width, walls, all) => {
    expect(
      roundTo(paintNeeded(roomInFeet(length, width, false), 120, 2, true), 1),
    ).toBe(walls);
    expect(
      roundTo(paintNeeded(roomInFeet(length, width, true), 120, 2, true), 1),
    ).toBe(all);
  });

  it("measures walls, openings and ceiling", () => {
    expect(roomInFeet(12, 10, false)).toBeCloseTo(403, 8);
    expect(roomInFeet(12, 10, true)).toBeCloseTo(523, 8);
  });

  it("treats coverage for all coats as already counting them", () => {
    expect(paintNeeded(280, 140, 2, false)).toBe(2);
    expect(paintNeeded(280, 140, 2, true)).toBe(4);
  });
});

describe("pickTins", () => {
  it("covers the litres with whole tins", () => {
    expect(pickTins(6.7)).toEqual([
      { size: 4, count: 1 },
      { size: 1, count: 3 },
    ]);
    expect(pickTins(4)).toEqual([{ size: 4, count: 1 }]);
    expect(pickTins(35)).toEqual([
      { size: 20, count: 1 },
      { size: 10, count: 1 },
      { size: 4, count: 1 },
      { size: 1, count: 1 },
    ]);
    for (let litres = 0.5; litres < 60; litres += 0.5) {
      const bought = pickTins(litres).reduce(
        (sum, { size, count }) => sum + size * count,
        0,
      );
      expect(bought).toBe(Math.ceil(litres));
    }
  });
});
