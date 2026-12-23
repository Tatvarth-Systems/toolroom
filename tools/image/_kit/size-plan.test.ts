import { describe, expect, it } from "vitest";

import {
  centerCrop,
  flip,
  planSize,
  tiltedSize,
  turnBy,
  turnedSize,
  UPRIGHT,
} from "./size-plan";

const photo = { width: 4000, height: 3000 };

describe("planSize", () => {
  it("keeps the size without a request", () => {
    expect(planSize(photo).size).toEqual(photo);
    expect(
      planSize(photo, { by: "box", fit: "fill", enlarge: true }).size,
    ).toEqual(photo);
  });

  it("scales by percent, never below one pixel", () => {
    expect(planSize(photo, { by: "percent", percent: 25 }).size).toEqual({
      width: 1000,
      height: 750,
    });
    expect(
      planSize({ width: 2, height: 900 }, { by: "percent", percent: 1 }).size,
    ).toEqual({ width: 1, height: 9 });
  });

  it("works out the missing side", () => {
    const { size } = planSize(photo, {
      by: "box",
      width: 1001,
      fit: "stretch",
      enlarge: false,
    });
    expect(size).toEqual({ width: 1001, height: 751 });
  });

  it("only enlarges when allowed", () => {
    const box = { by: "box", width: 8000, fit: "inside" } as const;
    expect(planSize(photo, { ...box, enlarge: false }).size).toEqual(photo);
    expect(planSize(photo, { ...box, enlarge: true }).size.height).toBe(6000);
  });

  it("stays inside, fills, pads or stretches a box", () => {
    const box = {
      by: "box",
      width: 600,
      height: 600,
      enlarge: false,
    } as const;
    expect(planSize(photo, { ...box, fit: "inside" }).size).toEqual({
      width: 600,
      height: 450,
    });
    expect(planSize(photo, { ...box, fit: "fill" })).toEqual({
      size: { width: 600, height: 600 },
      from: { x: 500, y: 0, width: 3000, height: 3000 },
      to: { x: 0, y: 0, width: 600, height: 600 },
    });
    expect(planSize(photo, { ...box, fit: "pad" }).to).toEqual({
      x: 0,
      y: 75,
      width: 600,
      height: 450,
    });
    expect(planSize(photo, { ...box, fit: "stretch" }).from).toEqual({
      x: 0,
      y: 0,
      ...photo,
    });
  });

  it("centers a small picture on a larger area without enlarging it", () => {
    expect(
      planSize(
        { width: 100, height: 50 },
        { by: "box", width: 200, height: 200, fit: "pad", enlarge: false },
      ).to,
    ).toEqual({ x: 50, y: 75, width: 100, height: 50 });
  });
});

describe("centerCrop", () => {
  it("cuts the longer side only", () => {
    expect(centerCrop(photo, 16 / 9)).toEqual({
      x: 0,
      y: 375,
      width: 4000,
      height: 2250,
    });
    expect(centerCrop({ width: 100, height: 100 }, 1000)).toMatchObject({
      width: 100,
      height: 1,
    });
  });
});

describe("turns", () => {
  it("come back to the start after four", () => {
    let turn = UPRIGHT;
    for (let i = 0; i < 4; i += 1) turn = turnBy(turn, 1);
    expect(turn).toEqual(UPRIGHT);
    expect(turnBy(UPRIGHT, -1).quarters).toBe(3);
  });

  it("go the way the visitor sees, also in a mirror", () => {
    // Flip and turn right is the same as turn left and flip.
    expect(turnBy(flip(UPRIGHT, "across"), 1)).toEqual(
      flip(turnBy(UPRIGHT, -1), "across"),
    );
  });

  it("flip twice to nothing, and both ways to a half turn", () => {
    expect(flip(flip(UPRIGHT, "down"), "down")).toEqual(UPRIGHT);
    expect(flip(flip(UPRIGHT, "across"), "down")).toEqual({
      quarters: 2,
      mirror: false,
    });
  });

  it("swap width and height", () => {
    expect(turnedSize(photo, { quarters: 1, mirror: true })).toEqual({
      width: 3000,
      height: 4000,
    });
  });
});

describe("tiltedSize", () => {
  it("cuts more the more a picture is tilted, and keeps the shape", () => {
    expect(tiltedSize(photo, 0)).toEqual(photo);
    const small = tiltedSize(photo, 2);
    const large = tiltedSize(photo, -10);
    expect(small.width).toBeLessThan(4000);
    expect(large.width).toBeLessThan(small.width);
    expect(large.width / large.height).toBeCloseTo(4 / 3, 2);
  });

  it("leaves no corner outside of the tilted picture", () => {
    for (const degrees of [1, 7, 30, 45]) {
      const { width, height } = tiltedSize(photo, degrees);
      const angle = (degrees * Math.PI) / 180;
      const reach = [
        (width / 2) * Math.cos(angle) + (height / 2) * Math.sin(angle),
        (width / 2) * Math.sin(angle) + (height / 2) * Math.cos(angle),
      ];
      expect(reach[0]).toBeLessThanOrEqual(photo.width / 2 + 1e-6);
      expect(reach[1]).toBeLessThanOrEqual(photo.height / 2 + 1e-6);
    }
  });
});
