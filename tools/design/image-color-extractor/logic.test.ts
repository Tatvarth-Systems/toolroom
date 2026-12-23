import { describe, expect, it } from "vitest";

import { extractColors } from "./logic";

/** Builds RGBA pixels from colors and how often each appears. */
const pixels = (...parts: [number[], number][]) =>
  new Uint8ClampedArray(
    parts.flatMap(([color, times]) => Array(times).fill(color).flat()),
  );

const RED = [220, 30, 30, 255];
const BLUE = [30, 60, 200, 255];
const GREY = [128, 128, 128, 255];

describe("extractColors", () => {
  it("finds flat colors exactly, most common first", () => {
    expect(extractColors(pixels([BLUE, 30], [RED, 60], [GREY, 10]), 3)).toEqual(
      [
        { hex: "#dc1e1e", share: 0.6 },
        { hex: "#1e3cc8", share: 0.3 },
        { hex: "#808080", share: 0.1 },
      ],
    );
  });

  it("notices a small accent in a large quiet area", () => {
    const shades = Array.from({ length: 20 }, (_, i): [number[], number] => [
      [200 + i, 200 + i, 195 + i, 255],
      200,
    ]);
    const found = extractColors(pixels(...shades, [RED, 20]), 3);
    expect(found.map(({ hex }) => hex)).toContain("#dc1e1e");
  });

  it("never gives more colors than there are", () => {
    expect(extractColors(pixels([RED, 5]), 8)).toEqual([
      { hex: "#dc1e1e", share: 1 },
    ]);
  });

  it("ignores see-through pixels", () => {
    expect(extractColors(pixels([[0, 0, 0, 0], 50], [RED, 5]), 2)).toHaveLength(
      1,
    );
    expect(extractColors(pixels([[0, 0, 0, 0], 50]), 2)).toEqual([]);
    expect(extractColors(new Uint8ClampedArray(), 2)).toEqual([]);
  });
});
