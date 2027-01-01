import { describe, expect, it } from "vitest";

import { PRESETS, SAFARI_ZOOM, worstZoom, zoomGain } from "./logic";

const screens = { minScreen: 360, maxScreen: 1280 };

describe("zoom", () => {
  it("enlarges fixed text fully", () => {
    expect(zoomGain({ minSize: 16, maxSize: 16, ...screens }, 1280)).toBe(5);
  });

  it("always reaches 200% when the largest size is at most 2.5 times the smallest", () => {
    for (const minScreen of [320, 600])
      for (const maxScreen of [700, 1280, 1920])
        expect(
          worstZoom({ minSize: 20, maxSize: 50, minScreen, maxScreen }).gain,
        ).toBeGreaterThanOrEqual(2);
  });

  it("needs closer sizes in Safari, which zooms in less far", () => {
    const sizes = { minSize: 20, ...screens };
    expect(
      worstZoom({ ...sizes, maxSize: 30 }, SAFARI_ZOOM).gain,
    ).toBeGreaterThanOrEqual(2);
    expect(worstZoom({ ...sizes, maxSize: 40 }, SAFARI_ZOOM).gain).toBeLessThan(
      2,
    );
  });

  it("notices text that can't be enlarged enough", () => {
    const { gain, screen } = worstZoom({
      minSize: 16,
      maxSize: 96,
      ...screens,
    });
    expect(gain).toBeLessThan(2);
    expect(screen).toBeGreaterThan(1000);
  });

  it("passes for the ready-made text sizes", () => {
    for (const preset of PRESETS.filter((p) => p.property === "font-size"))
      expect(worstZoom({ ...preset, ...screens }).gain).toBeGreaterThan(2);
  });
});
