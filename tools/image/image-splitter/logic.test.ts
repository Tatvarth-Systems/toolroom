import { describe, expect, it } from "vitest";

import { evenArea, nameOf, planGrid, planStrips } from "./logic";

const area = { x: 10, y: 20, width: 1000, height: 701 };

describe("image pieces", () => {
  it("cover the area exactly", () => {
    for (const [columns, rows] of [
      [3, 3],
      [7, 1],
      [1, 9],
    ]) {
      const pieces = planGrid(area, columns, rows);
      expect(pieces).toHaveLength(columns * rows);
      const covered = pieces.reduce((a, b) => a + b.width * b.height, 0);
      expect(covered).toBe(1000 * 701);
      const last = pieces[pieces.length - 1];
      expect(last.x + last.width).toBe(1010);
      expect(last.y + last.height).toBe(721);
    }
  });

  it("all get the same size in an even area", () => {
    const sizes = planGrid(evenArea(area, 3, 3), 3, 3).map(
      ({ width, height }) => `${width} ${height}`,
    );
    expect(new Set(sizes)).toEqual(new Set(["333 233"]));
  });

  it("leave the rest to the last strip", () => {
    expect(planStrips(area, 300).map(({ height }) => height)).toEqual([
      300, 300, 101,
    ]);
    expect(planStrips(area, 5000)).toHaveLength(1);
  });

  it("have names that sort in order", () => {
    expect(nameOf("a", 0, 12, false)).toBe("a-01");
    expect(nameOf("a", 0, 9, true)).toBe("a-9");
  });
});
