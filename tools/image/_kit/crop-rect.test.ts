import { describe, expect, it } from "vitest";

import {
  dragSides,
  moveRect,
  reshapeRect,
  snapRect,
  type Side,
} from "./crop-rect";

const bounds = { width: 1000, height: 600 };
const rect = { x: 200, y: 100, width: 400, height: 200 };

describe("dragSides", () => {
  it("moves only the sides it is given", () => {
    expect(dragSides(rect, ["right"], 50, 99, bounds)).toEqual({
      ...rect,
      width: 450,
    });
    expect(dragSides(rect, ["left", "top"], -20, 10, bounds)).toEqual({
      x: 180,
      y: 110,
      width: 420,
      height: 190,
    });
  });

  it("stops at the edge and never turns inside out", () => {
    expect(dragSides(rect, ["right"], 9999, 0, bounds).width).toBe(800);
    expect(dragSides(rect, ["left"], 9999, 0, bounds).width).toBe(8);
  });

  it("keeps the shape from every side and stays on the picture", () => {
    const ways: Side[][] = [
      ["left"],
      ["right"],
      ["top"],
      ["bottom"],
      ["left", "top"],
      ["right", "top"],
      ["left", "bottom"],
      ["right", "bottom"],
    ];
    for (const sides of ways)
      for (const by of [-700, -30, 30, 700]) {
        const next = dragSides(rect, sides, by, by, bounds, 2);
        expect(next.width / next.height).toBeCloseTo(2);
        expect(next.x).toBeGreaterThanOrEqual(-1e-9);
        expect(next.y).toBeGreaterThanOrEqual(-1e-9);
        expect(next.x + next.width).toBeLessThanOrEqual(1000 + 1e-9);
        expect(next.y + next.height).toBeLessThanOrEqual(600 + 1e-9);
      }
  });

  it("holds the opposite corner still", () => {
    const next = dragSides(rect, ["left", "top"], -100, 0, bounds, 2);
    expect(next.x + next.width).toBe(600);
    expect(next.y + next.height).toBe(300);
  });
});

describe("moveRect, reshapeRect and snapRect", () => {
  it("stay on the picture", () => {
    expect(moveRect(rect, 9999, -9999, bounds)).toMatchObject({ x: 600, y: 0 });
    const tall = reshapeRect(rect, 0.5, bounds);
    expect(tall.width / tall.height).toBeCloseTo(0.5);
    expect(tall.y + tall.height).toBeLessThanOrEqual(600);
    expect(
      snapRect({ x: 999.7, y: -3, width: 0.2, height: 900 }, bounds),
    ).toEqual({ x: 999, y: 0, width: 1, height: 600 });
  });
});
