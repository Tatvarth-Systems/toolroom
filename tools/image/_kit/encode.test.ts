import { describe, expect, it } from "vitest";

import { avifQuality, colorsFor } from "./encode";

describe("quality scales", () => {
  it("give a PNG fewer colors as quality falls", () => {
    expect(colorsFor(99)).toBe(256);
    expect(colorsFor(80)).toBe(256);
    expect(colorsFor(40)).toBe(64);
    expect(colorsFor(1)).toBe(4);
  });

  it("rise steadily for AVIF and reach the top", () => {
    expect(avifQuality(75)).toBe(51);
    expect(avifQuality(100)).toBe(100);
    for (let q = 2; q <= 100; q += 1)
      expect(avifQuality(q)).toBeGreaterThanOrEqual(avifQuality(q - 1));
  });
});
