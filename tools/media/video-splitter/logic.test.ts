import { describe, expect, it } from "vitest";

import { namePart, planParts } from "./logic";

/** Gives the lengths of the pieces, rounded. */
const lengths = (parts: { start: number; end: number }[]) =>
  parts.map(({ start, end }) => Math.round((end - start) * 100) / 100);

describe("planParts", () => {
  it("cuts by length, count and marks", () => {
    expect(lengths(planParts(70, { by: "length", seconds: 30 }))).toEqual([
      30, 30, 10,
    ]);
    expect(lengths(planParts(60, { by: "length", seconds: 30 }))).toEqual([
      30, 30,
    ]);
    expect(lengths(planParts(9, { by: "count", count: 3 }))).toEqual([3, 3, 3]);
    expect(
      lengths(planParts(10, { by: "marks", marks: [7, 2, 2, 0, 10] })),
    ).toEqual([2, 5, 3]);
  });

  it("never exceeds the length when it cuts at key frames", () => {
    const keys = [0, 4, 8, 12, 16, 20];
    const parts = planParts(22, { by: "length", seconds: 10 }, keys);
    expect(lengths(parts)).toEqual([8, 8, 6]);
    expect(parts[1].start).toBe(8);
  });

  it("takes the next key frame when there is none in time", () => {
    expect(
      lengths(planParts(30, { by: "length", seconds: 5 }, [0, 12, 24])),
    ).toEqual([12, 12, 6]);
    expect(planParts(30, { by: "length", seconds: 5 }, [0])).toHaveLength(1);
  });

  it("moves other cuts to the nearest key frame, each used once", () => {
    const keys = [0, 5, 10];
    expect(
      lengths(planParts(12, { by: "marks", marks: [4, 5.5, 9] }, keys)),
    ).toEqual([5, 5, 2]);
  });
});

describe("namePart", () => {
  it("fills up numbers", () => {
    expect(namePart("trip", 0, 12)).toBe("trip-01");
    expect(namePart("trip", 2, 9)).toBe("trip-3");
  });
});
