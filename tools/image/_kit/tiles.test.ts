import { describe, expect, it } from "vitest";

import { coverRect, scaleLayout, scaleToFit, type Layout } from "./tiles";

const part = { x: 0, y: 0, width: 1, height: 1 };

describe("tiles", () => {
  it("still touch after scaling", () => {
    const layout: Layout = {
      size: { width: 100, height: 300 },
      tiles: [0, 1, 2].map((source) => ({
        source,
        from: part,
        to: { x: 0, y: source * 100, width: 100, height: 100 },
      })),
    };
    for (const scale of [0.333, 0.517, 0.9]) {
      const { size, tiles } = scaleLayout(layout, scale);
      tiles.slice(1).forEach(({ to }, index) => {
        const last = tiles[index].to;
        expect(to.y).toBe(last.y + last.height);
      });
      expect(tiles[2].to.y + tiles[2].to.height).toBe(size.height);
    }
  });

  it("shrink only when they have to", () => {
    expect(scaleToFit({ width: 500, height: 500 }, 1000, 1e6)).toBe(1);
    expect(scaleToFit({ width: 100, height: 4000 }, 1000, 1e6)).toBe(0.25);
    expect(scaleToFit({ width: 2000, height: 2000 }, 9000, 1e6)).toBe(0.5);
  });

  it("fill a cell from the wanted side", () => {
    const wide = { width: 400, height: 200 };
    const cell = { width: 50, height: 50 };
    expect(coverRect(wide, cell, { x: 0, y: 0.5, zoom: 1 })).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 200,
    });
    expect(coverRect(wide, cell, { x: 1, y: 0.5, zoom: 2 })).toEqual({
      x: 300,
      y: 50,
      width: 100,
      height: 100,
    });
  });
});
