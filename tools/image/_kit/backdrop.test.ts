import { describe, expect, it } from "vitest";

import { edgeColor, planBackdrop, roomFor, type Backdrop } from "./backdrop";

describe("planBackdrop", () => {
  it("adds space on two sides only when there is no margin", () => {
    const wide = planBackdrop(
      { width: 1200, height: 800 },
      { ratio: 1, space: 0 },
    );
    expect(wide.size).toEqual({ width: 1200, height: 1200 });
    expect(wide.picture).toEqual({ x: 0, y: 200, width: 1200, height: 800 });
  });

  it("never gets smaller than the picture and keeps the shape", () => {
    for (const ratio of [0.5625, 0.8, 1, 1.5, 16 / 9])
      for (const picture of [
        { width: 1201, height: 799 },
        { width: 333, height: 1000 },
      ])
        for (const space of [0, 5, 20]) {
          const { size } = planBackdrop(picture, { ratio, space });
          expect(size.width).toBeGreaterThanOrEqual(picture.width);
          expect(size.height).toBeGreaterThanOrEqual(picture.height);
          expect(Math.abs(size.width / size.height - ratio)).toBeLessThan(0.01);
        }
  });

  it("leaves the margin on all sides", () => {
    const { picture } = planBackdrop(
      { width: 1000, height: 1000 },
      { ratio: 1, space: 10 },
    );
    expect(picture).toMatchObject({ x: 100, y: 100 });
  });
});

describe("roomFor", () => {
  const story: Backdrop = {
    ratio: 9 / 16,
    space: 0,
    round: 0,
    fill: { kind: "color" },
  };

  it("shrinks only what would get too large", () => {
    expect(roomFor({ width: 4000, height: 3000 }, story)).toBe(1);
    const panorama = { width: 12000, height: 3000 };
    const room = roomFor(panorama, story);
    const { size } = planBackdrop(
      { width: 12000 * room, height: 3000 * room },
      story,
    );
    expect(size.height).toBeLessThanOrEqual(16383);
    expect(size.width * size.height).toBeLessThan(60_100_000);
  });
});

describe("edgeColor", () => {
  it("averages the edges and ignores the middle", () => {
    const size = { width: 3, height: 3 };
    const data = new Uint8ClampedArray(36).fill(200);
    for (let i = 3; i < 36; i += 4) data[i] = 255;
    data.set([0, 0, 0, 255], 16);
    expect(edgeColor(data, size)).toBe("rgb(200 200 200)");
    expect(edgeColor(new Uint8ClampedArray(36), size)).toBe("rgb(255 255 255)");
  });
});
