import { describe, expect, it } from "vitest";

import { averageCells, gridFor, toPixels } from "./cover";

describe("averageCells", () => {
  it("leaves only the average of each cell", () => {
    // Two rows of four pixels, black and white in turn on the left, all white on the right.
    const row = [0, 255, 255, 255].flatMap((n) => [n, n, n, 255]);
    const cells = averageCells(
      Uint8ClampedArray.from([...row, ...row]),
      4,
      2,
      2,
      1,
    );
    expect([...cells]).toEqual([128, 128, 128, 255, 255, 255, 255, 255]);
  });

  it("ignores the colour of clear pixels", () => {
    const cells = averageCells(
      Uint8ClampedArray.from([200, 0, 0, 255, 9, 9, 9, 0]),
      2,
      1,
      1,
      1,
    );
    expect([...cells]).toEqual([200, 0, 0, 128]);
  });
});

it("never leaves more than a few cells, however large the area is", () => {
  for (const [width, height] of [
    [4000, 4000],
    [2000, 60],
    [30, 900],
    [3, 2],
  ])
    for (const style of ["pixels", "blur"] as const) {
      const { columns, rows } = gridFor({ width, height }, style);
      expect(Math.min(columns, rows)).toBeLessThanOrEqual(5);
      expect(Math.max(columns, rows)).toBeLessThanOrEqual(16);
      expect(Math.min(columns, rows)).toBeGreaterThanOrEqual(1);
    }
});

it("covers every pixel the rectangle touches and stays inside the picture", () => {
  expect(
    toPixels({ x: 10.4, y: -5, width: 5.2, height: 20 }, 1, 14, 100),
  ).toEqual({ x: 10, y: 0, width: 4, height: 15 });
  expect(toPixels({ x: 1, y: 1, width: 1, height: 1 }, 2.5, 100, 100)).toEqual({
    x: 2,
    y: 2,
    width: 3,
    height: 3,
  });
});
