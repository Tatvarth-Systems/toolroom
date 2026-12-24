import { describe, expect, it } from "vitest";

import { gainAt, keptRanges, totalOf } from "./logic";

const mark = { start: 10, end: 20 };

describe("keptRanges", () => {
  it("keeps only the marked part", () => {
    expect(keptRanges(mark, "keep", 60)).toEqual([mark]);
  });
  it("keeps what is around a part that goes", () => {
    const kept = keptRanges(mark, "remove", 60);
    expect(kept).toEqual([
      { start: 0, end: 10 },
      { start: 20, end: 60 },
    ]);
    expect(totalOf(kept)).toBe(50);
  });
  it("leaves no crumbs at the edges, and nothing when all is marked", () => {
    expect(keptRanges({ start: 0, end: 20 }, "remove", 60)).toEqual([
      { start: 20, end: 60 },
    ]);
    expect(keptRanges({ start: 0, end: 60 }, "remove", 60)).toEqual([]);
  });
});

describe("gainAt", () => {
  it("fades at the ends of the result, not at the seam", () => {
    const ranges = keptRanges(mark, "remove", 60);
    expect(gainAt(0, ranges, 2, 2)).toBe(0);
    expect(gainAt(2, ranges, 2, 2)).toBe(1);
    expect(gainAt(10, ranges, 2, 2)).toBe(1);
    expect(gainAt(20, ranges, 2, 2)).toBe(1);
    expect(gainAt(60, ranges, 2, 2)).toBeCloseTo(0);
  });
});
