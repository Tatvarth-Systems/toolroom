import { describe, expect, it } from "vitest";

import { measureSound } from "./listen";
import { nameByTime, pictureBits } from "./recorder";

describe("recorder", () => {
  it("names recordings after their moment", () => {
    expect(nameByTime("screen", new Date(2026, 0, 5, 9, 7, 3))).toBe(
      "screen-2026-01-05-090703",
    );
  });

  it("gives larger pictures more data, within limits", () => {
    expect(pictureBits(1920, 1080, 30)).toBe(6220800);
    expect(pictureBits(1920, 1080, 60)).toBeLessThan(9e6);
    expect(pictureBits(320, 240, 30)).toBe(1.5e6);
    expect(pictureBits(5120, 2880, 60)).toBe(24e6);
  });
});

describe("measureSound", () => {
  it("measures peak and average", () => {
    const wave = Float32Array.from({ length: 4800 }, (_, index) =>
      Math.sin((2 * Math.PI * index) / 48),
    );
    expect(measureSound(wave).peak).toBeCloseTo(0, 2);
    expect(measureSound(wave).rms).toBeCloseTo(-3.01, 2);
    expect(measureSound(new Float32Array(10)).peak).toBe(-100);
  });
});
