import { describe, expect, it } from "vitest";

import { keepChanges, planMoments } from "./logic";

describe("planMoments", () => {
  it("spaces pictures evenly and follows the speed", () => {
    expect(planMoments({ start: 2, end: 3 }, 100, 1)).toHaveLength(10);
    expect(planMoments({ start: 2, end: 4 }, 100, 2)).toHaveLength(10);
    expect(planMoments({ start: 2, end: 4 }, 100, 2)[1]).toBeCloseTo(2.2);
    expect(planMoments({ start: 1, end: 1.01 }, 100, 1)).toEqual([1]);
  });
});

describe("keepChanges", () => {
  it("clears what looks the same and remembers what is new", () => {
    const shown = Uint8ClampedArray.of(10, 10, 10, 255, 200, 0, 0, 255);
    const data = Uint8ClampedArray.of(13, 10, 8, 255, 100, 0, 0, 255);
    expect(keepChanges(data, shown)).toBe(1);
    expect([...data]).toEqual([13, 10, 8, 0, 100, 0, 0, 255]);
    expect([...shown]).toEqual([10, 10, 10, 255, 100, 0, 0, 255]);
  });

  it("doesn't let small steps add up unseen", () => {
    const shown = Uint8ClampedArray.of(10, 10, 10, 255);
    expect(keepChanges(Uint8ClampedArray.of(15, 10, 10, 255), shown)).toBe(0);
    expect(keepChanges(Uint8ClampedArray.of(20, 10, 10, 255), shown)).toBe(1);
  });
});
