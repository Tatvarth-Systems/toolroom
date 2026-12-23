import { describe, expect, it } from "vitest";

import { parseColor, toOklch } from "@/lib/color";

import {
  baseFrom,
  buildPalette,
  HARMONY_OPTIONS,
  keepLocked,
  readPalette,
  writePalette,
} from "./logic";

const BASE = "#0f766e";

describe("buildPalette", () => {
  it("always gives five colors with the exact base among them", () => {
    for (const { value } of HARMONY_OPTIONS) {
      const palette = buildPalette(BASE, value);
      expect(palette).toHaveLength(5);
      expect(palette).toContain(BASE);
    }
  });

  it("puts the complement on the other side of the wheel", () => {
    const [, base, , , opposite] = buildPalette("#b45309", "complementary").map(
      (hex) => toOklch(parseColor(hex)!).h,
    );
    const gap = Math.abs(base - opposite);
    expect(Math.min(gap, 360 - gap)).toBeGreaterThan(175);
  });

  it("copes with greys, black, white and rubbish", () => {
    for (const base of ["#000000", "#ffffff", "#808080"])
      expect(
        buildPalette(base, "single").every((hex) => /^#[\da-f]{6}$/.test(hex)),
      ).toBe(true);
    expect(buildPalette("nope", "single")).toEqual([]);
  });
});

describe("keepLocked", () => {
  it("replaces only what isn't locked", () => {
    expect(keepLocked(["a", "b"], ["c", "d"], new Set([1]))).toEqual([
      "c",
      "b",
    ]);
  });
});

describe("page address", () => {
  it("survives a round trip and rejects anything else", () => {
    const palette = buildPalette(BASE, "triadic");
    expect(readPalette(writePalette(palette))).toEqual(palette);
    expect(readPalette("colors=123456")).toBeUndefined();
    expect(readPalette("colors=zzzzzz-1-2-3-4")).toBeUndefined();
    expect(readPalette("")).toBeUndefined();
  });
});

describe("baseFrom", () => {
  it("gives a HEX color at the ends of the range", () => {
    expect(baseFrom(0, 0, 0)).toMatch(/^#[\da-f]{6}$/);
    expect(baseFrom(1, 1, 1)).toMatch(/^#[\da-f]{6}$/);
  });
});
