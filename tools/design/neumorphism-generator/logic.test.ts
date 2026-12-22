import { describe, expect, it } from "vitest";

import { contrastRatio, luminance, parseColor } from "@/lib/color";

import {
  edgeColor,
  roomFor,
  softCss,
  softParts,
  softShades,
  type Soft,
} from "./logic";

const SOFT: Soft = {
  color: "#e3e1dc",
  surface: "raised",
  light: "top-left",
  distance: 10,
  blur: 24,
  strength: 40,
  radius: 24,
};

describe("soft shapes", () => {
  it("makes one shade lighter and one darker", () => {
    const { light, dark } = softShades(SOFT);
    const own = luminance(parseColor(SOFT.color)!);
    expect(luminance(parseColor(light)!)).toBeGreaterThan(own);
    expect(luminance(parseColor(dark)!)).toBeLessThan(own);
  });

  it("drops the dark shadow away from the light", () => {
    const { dark } = softShades(SOFT);
    expect(softParts(SOFT).shadows[0]).toBe(`10px 10px 24px ${dark}`);
    expect(softParts({ ...SOFT, light: "bottom-right" }).shadows[0]).toBe(
      `-10px -10px 24px ${dark}`,
    );
    expect(softParts({ ...SOFT, surface: "pressed" }).shadows[0]).toMatch(
      /^inset /,
    );
  });

  it("bends the surface with a gradient that turns around when hollow", () => {
    const domed = softParts({ ...SOFT, surface: "domed" }).background;
    const [, a, b] = domed.match(/135deg, (#\w+), (#\w+)/)!;
    expect(softParts({ ...SOFT, surface: "hollow" }).background).toBe(
      `linear-gradient(135deg, ${b}, ${a})`,
    );
  });

  it("finds an edge that is visible on any color", () => {
    for (const color of ["#ffffff", "#e3e1dc", "#808080", "#7a1f3d", "#000000"])
      expect(
        contrastRatio(parseColor(edgeColor(color))!, parseColor(color)!),
      ).toBeGreaterThanOrEqual(3);
  });

  it("warns about colors without room for a shade", () => {
    expect(roomFor("#ffffff")).toBe("too light");
    expect(roomFor("#0a0a0a")).toBe("too dark");
    expect(roomFor(SOFT.color)).toBe("ok");
  });

  it("writes the edge only when asked", () => {
    expect(softCss(SOFT, true)).toContain("border: 1px solid #");
    expect(softCss(SOFT, false)).not.toContain("border:");
  });
});
