import { describe, expect, it } from "vitest";

import { frameSize, placeShot, planShots } from "./gif-plan";

const plain = { delay: 100, hold: 0, isBounce: false, isReversed: false };

describe("planShots", () => {
  /** Gives the order of the pictures only. */
  const order = (count: number, more: Partial<typeof plain>) =>
    planShots(count, { ...plain, ...more }).map(({ index }) => index);

  it("orders the pictures", () => {
    expect(order(4, {})).toEqual([0, 1, 2, 3]);
    expect(order(4, { isReversed: true })).toEqual([3, 2, 1, 0]);
    expect(order(4, { isBounce: true })).toEqual([0, 1, 2, 3, 2, 1]);
    expect(order(2, { isBounce: true })).toEqual([0, 1]);
    expect(order(1, { isBounce: true })).toEqual([0]);
  });

  it("shows the last picture longer", () => {
    const delays = planShots(3, { ...plain, hold: 900, isBounce: true });
    expect(delays.map(({ delay }) => delay)).toEqual([100, 100, 1000, 100]);
  });
});

describe("frames", () => {
  it("keep the shape and are never larger than the first picture", () => {
    expect(frameSize({ width: 3000, height: 2000 }, 600)).toEqual({
      width: 600,
      height: 400,
    });
    expect(frameSize({ width: 200, height: 400 }, 600)).toEqual({
      width: 200,
      height: 400,
    });
    expect(frameSize({ width: 3000, height: 2000 }, 600, 1)).toEqual({
      width: 600,
      height: 600,
    });
  });

  it("are filled, or show the whole picture", () => {
    const [picture, frame] = [
      { width: 400, height: 200 },
      { width: 100, height: 100 },
    ];
    expect(placeShot(picture, frame, "cover").from).toEqual({
      x: 100,
      y: 0,
      width: 200,
      height: 200,
    });
    expect(placeShot(picture, frame, "contain").to).toEqual({
      x: 0,
      y: 25,
      width: 100,
      height: 50,
    });
  });
});
