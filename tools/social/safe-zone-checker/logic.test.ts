import { describe, expect, it } from "vitest";

import { checkArea, clock, placeOn, shareText } from "./logic";

describe("placeOn", () => {
  it("shows a wide video whole, or fills the screen with it", () => {
    const video = { width: 1920, height: 1080 };
    expect(placeOn(video, "whole")).toEqual({
      x: 0,
      y: 656.25,
      width: 1080,
      height: 607.5,
    });
    const filled = placeOn(video, "fill");
    expect(filled.height).toBe(1920);
    expect(filled.x).toBeLessThan(0);
  });

  it("puts an upright video exactly on the screen", () => {
    for (const placing of ["whole", "fill"] as const)
      expect(placeOn({ width: 720, height: 1280 }, placing)).toEqual({
        x: 0,
        y: 0,
        width: 1080,
        height: 1920,
      });
  });
});

describe("checkArea", () => {
  it("finds text at the bottom covered and in the middle free", () => {
    const low = checkArea({ x: 200, y: 1600, width: 600, height: 200 });
    expect(low.every(({ share }) => share === 1)).toBe(true);
    const middle = checkArea({ x: 200, y: 600, width: 500, height: 200 });
    expect(middle.every(({ share }) => share === 0)).toBe(true);
  });

  it("tells the apps apart", () => {
    const checks = checkArea({ x: 900, y: 900, width: 60, height: 100 });
    const covered = checks.filter(({ share }) => share > 0);
    expect(covered.map(({ id }) => id)).toEqual(["tiktok", "shorts"]);
  });
});

describe("shareText", () => {
  it("never calls a small overlap free", () => {
    expect(shareText(0)).toBe("Free");
    expect(shareText(0.001)).toBe("1% covered");
    expect(shareText(0.42)).toBe("42% covered");
    expect(shareText(1)).toBe("Fully covered");
  });
});

describe("clock", () => {
  it("writes minutes and seconds", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(75.9)).toBe("1:15");
  });
});
