import { describe, expect, it } from "vitest";

import { parseColor, toOklch } from "@/lib/color";

import { buildScale } from "./logic";

/** Returns the lightness of each step. */
const lightness = (base: string) =>
  buildScale(base).map(({ hex }) => toOklch(parseColor(hex)!).l);

describe("buildScale", () => {
  it("keeps the base color unchanged at the step that fits its lightness", () => {
    const scale = buildScale("#1d4ed8");
    expect(scale).toHaveLength(11);
    expect(scale.find((step) => step.isBase)).toEqual({
      name: "700",
      hex: "#1d4ed8",
      isBase: true,
    });
    expect(buildScale("#facc15").find((step) => step.isBase)?.name).toBe("200");
  });

  it("always runs from light to dark, even for extreme colors", () => {
    for (const base of [
      "#1d4ed8",
      "#ff0000",
      "#ffff00",
      "#fde68a",
      "#0b1020",
      "#808080",
      "#ffffff",
      "#000000",
      "#fdf2f8",
    ]) {
      const steps = lightness(base);
      steps.slice(1).forEach((step, index) => {
        expect(step, `${base} step ${index + 1}`).toBeLessThan(steps[index]);
      });
    }
  });

  it("keeps greys grey", () => {
    for (const { hex } of buildScale("#808080"))
      expect(toOklch(parseColor(hex)!).c).toBeLessThan(0.002);
  });

  it("returns nothing for text that isn't a color", () => {
    expect(buildScale("nope")).toEqual([]);
  });
});
