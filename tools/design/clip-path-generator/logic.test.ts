import { describe, expect, it } from "vitest";

import {
  addCorner,
  clipInPixels,
  clipValue,
  MAX_CORNERS,
  SHAPES,
  snap,
} from "./logic";

describe("clipValue", () => {
  it("writes the three kinds of shapes", () => {
    expect(clipValue({ kind: "polygon", corners: SHAPES[0].corners })).toBe(
      "polygon(50% 0, 100% 100%, 0 100%)",
    );
    expect(clipValue({ kind: "circle", x: 50, y: 40, radius: 35 })).toBe(
      "circle(35% at 50% 40%)",
    );
    expect(
      clipValue({ kind: "ellipse", x: 50, y: 50, across: 45, down: 30 }),
    ).toBe("ellipse(45% 30% at 50% 50%)");
  });
});

describe("shapes", () => {
  it("stay inside the box and under the limit", () => {
    for (const { name, corners } of SHAPES) {
      expect(corners.length, name).toBeLessThanOrEqual(MAX_CORNERS);
      for (const { x, y } of corners)
        expect(Math.min(x, y, 100 - x, 100 - y), name).toBeGreaterThanOrEqual(
          0,
        );
    }
  });

  it("gives the star ten corners, half of them near the middle", () => {
    const star = SHAPES.find(({ name }) => name === "Star")!.corners;
    expect(star).toHaveLength(10);
    expect(star[0]).toEqual({ x: 50, y: 0 });
    expect(star[5]).toEqual({ x: 50, y: 70 });
  });
});

describe("editing", () => {
  it("snaps to the raster and to the edges", () => {
    expect(snap(12.4, 5)).toBe(10);
    expect(snap(12.4, 1)).toBe(12);
    expect(snap(-8, 5)).toBe(0);
    expect(snap(140, 1)).toBe(100);
  });

  it("puts a new corner into the longest side", () => {
    expect(
      addCorner([
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 80 },
      ]),
    ).toContainEqual({ x: 5, y: 40 });
  });
});

describe("clipInPixels", () => {
  it("measures a circle against the diagonal like CSS", () => {
    const clip = { kind: "circle", x: 50, y: 50, radius: 50 } as const;
    expect(clipInPixels(clip, 200, 200)).toMatchObject({ x: 100, down: 100 });
    const wide = clipInPixels(clip, 400, 300);
    expect(wide.kind === "ellipse" && wide.across).toBeCloseTo(176.78, 2);
  });
});
