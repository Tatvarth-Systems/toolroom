import { describe, expect, it } from "vitest";

import { cellsOf, CENTERED, MOST, pushView, templatesFor } from "./logic";

describe("collage layouts", () => {
  it("have a place for every picture, without overlaps or holes", () => {
    for (let count = 1; count <= MOST; count += 1) {
      const list = templatesFor(count);
      expect(list.length).toBeGreaterThan(0);
      for (const template of list) {
        const cells = cellsOf(template, { width: 1003, height: 797 }, 0, 0);
        expect(cells).toHaveLength(count);
        const area = cells.reduce(
          (sum, { width, height }) => sum + width * height,
          0,
        );
        expect(area).toBe(1003 * 797);
      }
    }
  });

  it("differ from each other", () => {
    for (const count of [1, 2, 3, 4, 6, 9]) {
      const looks = templatesFor(count).map((template) =>
        JSON.stringify(
          cellsOf(template, { width: 1200, height: 1200 }, 0, 0).sort(
            (a, b) => a.y - b.y || a.x - b.x,
          ),
        ),
      );
      expect(new Set(looks).size).toBe(looks.length);
    }
  });

  it("keep gaps and margin", () => {
    const [a, b] = cellsOf(
      { way: "rows", counts: [2], weights: [1] },
      { width: 230, height: 100 },
      10,
      10,
    );
    expect(a).toEqual({ x: 10, y: 10, width: 100, height: 80 });
    expect(b.x).toBe(120);
  });
});

describe("pushView", () => {
  const picture = { width: 400, height: 200 };
  const cell = { width: 100, height: 100 };

  it("follows the pointer and stops at the edge", () => {
    // Half of the picture is hidden, so a push by a quarter cell moves a quarter of that.
    expect(pushView(CENTERED, picture, cell, 0.25, 0).x).toBeCloseTo(0.25);
    expect(pushView(CENTERED, picture, cell, 5, 0).x).toBe(0);
    expect(pushView(CENTERED, picture, cell, -5, 0).x).toBe(1);
  });

  it("doesn't move where nothing is hidden", () => {
    expect(pushView(CENTERED, picture, cell, 0, 0.5).y).toBe(0.5);
    expect(
      pushView({ ...CENTERED, zoom: 2 }, picture, cell, 0, 0.25).y,
    ).toBeLessThan(0.5);
  });
});
