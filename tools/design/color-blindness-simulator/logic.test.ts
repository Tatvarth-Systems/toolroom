import { describe, expect, it } from "vitest";

import { findClashes, simulateHex, simulatePixels, VISIONS } from "./logic";

describe("simulateHex", () => {
  it("leaves black, white and greys almost alone", () => {
    for (const { value } of VISIONS)
      for (const hex of ["#000000", "#808080", "#ffffff"]) {
        const seen = simulateHex(hex, value, 1);
        const level = parseInt(hex.slice(1, 3), 16);
        for (const at of [1, 3, 5])
          expect(
            Math.abs(parseInt(seen.slice(at, at + 2), 16) - level),
          ).toBeLessThanOrEqual(1);
      }
  });

  it("changes nothing at strength zero", () => {
    for (const { value } of VISIONS)
      expect(simulateHex("#c8442f", value, 0)).toBe("#c8442f");
  });

  it("turns everything grey without color vision", () => {
    expect(simulateHex("#ff0000", "mono", 1)).toMatch(/^#(..)\1\1$/);
  });
});

describe("simulatePixels", () => {
  it("keeps transparency", () => {
    const pixels = new Uint8ClampedArray([255, 0, 0, 77]);
    simulatePixels(pixels, "deutan", 1);
    expect(pixels[3]).toBe(77);
  });
});

describe("findClashes", () => {
  it("finds a red and green that become alike, but only for that group", () => {
    const pair = ["#c0392b", "#6b7a1e"];
    expect(findClashes(pair, "deutan", 1)).toEqual([{ first: 0, second: 1 }]);
    expect(findClashes(pair, "tritan", 1)).toEqual([]);
  });

  it("doesn't blame the deficiency for colors that were alike before", () => {
    expect(findClashes(["#ff0000", "#fe0000"], "deutan", 1)).toEqual([]);
    expect(findClashes([], "deutan", 1)).toEqual([]);
  });
});
