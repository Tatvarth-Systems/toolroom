import { describe, expect, it } from "vitest";

import {
  fitSide,
  readSize,
  scaleName,
  sizeText,
  startSize,
  times,
} from "./logic";

const icon = { width: 24, height: 12 };

describe("sizes", () => {
  it("keeps the shape", () => {
    expect(fitSide(icon, "width", 100)).toEqual({ width: 100, height: 50 });
    expect(fitSide(icon, "height", 100)).toEqual({ width: 200, height: 100 });
    expect(fitSide({ width: 900, height: 1 }, "width", 10).height).toBe(1);
  });

  it("refuses sizes a browser can't draw", () => {
    expect(readSize(icon, "width", "512")).toEqual({ width: 512, height: 256 });
    expect(readSize(icon, "height", "5000")).toBeUndefined();
    expect(readSize(icon, "width", "12.5")).toBeUndefined();
    expect(readSize(icon, "width", "")).toBeUndefined();
  });

  it("multiplies in whole pixels", () => {
    expect(times({ width: 10.5, height: 4.2 }, 3)).toEqual({
      width: 32,
      height: 13,
    });
    expect(sizeText({ width: 10.52, height: 4 })).toBe("10.5 × 4");
  });

  it("starts with a size that can be drawn", () => {
    expect(startSize(icon)).toEqual({ width: 96, height: 48 });
    expect(startSize({ width: 16000, height: 400 })).toEqual({
      width: 8000,
      height: 200,
    });
  });

  it("names files like apps expect", () => {
    expect([1, 2, 3].map((f) => scaleName("logo", f, "png"))).toEqual([
      "logo.png",
      "logo@2x.png",
      "logo@3x.png",
    ]);
  });
});
