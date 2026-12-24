import { describe, expect, it } from "vitest";

import {
  everySeconds,
  nameMoment,
  planSheet,
  spread,
  stepFrame,
} from "./logic";

describe("moments", () => {
  it("takes one every few seconds, never at the very end", () => {
    expect(everySeconds({ start: 0, end: 10 }, 5)).toEqual([0, 5]);
    expect(everySeconds({ start: 1, end: 10 }, 4)).toEqual([1, 5, 9]);
    expect(everySeconds({ start: 0, end: 1 }, 5)).toEqual([0]);
  });

  it("spreads them evenly", () => {
    expect(spread({ start: 0, end: 8 }, 4)).toEqual([1, 3, 5, 7]);
  });

  it("goes one picture on or back", () => {
    expect(Math.floor(stepFrame(1, 25, 1) * 25)).toBe(26);
    expect(Math.floor(stepFrame(stepFrame(1, 25, 1), 25, -1) * 25)).toBe(25);
    expect(stepFrame(0, 30, -1)).toBeLessThan(1 / 30);
  });
});

describe("nameMoment", () => {
  it("sorts by time", () => {
    expect(nameMoment(3723.456)).toBe("01-02-03.46");
    expect(nameMoment(59.999)).toBe("00-01-00.00");
  });
});

describe("planSheet", () => {
  it("fits the pictures with gaps", () => {
    const { cell, gap, sheet } = planSheet(
      { width: 1920, height: 1080 },
      { width: 1600, columns: 4, rows: 3 },
    );
    expect(sheet.width).toBeLessThanOrEqual(1600);
    expect(sheet.width).toBe(4 * cell.width + 5 * gap);
    expect(cell.width / cell.height).toBeCloseTo(16 / 9, 1);
  });
});
