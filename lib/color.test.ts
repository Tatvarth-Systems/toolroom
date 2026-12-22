import { describe, expect, it } from "vitest";

import {
  contrastRatio,
  formatHsl,
  formatHwb,
  formatOklch,
  formatRatio,
  formatRgb,
  fromOklch,
  inSrgb,
  nearestName,
  parseColor,
  readableOn,
  toCmyk,
  toHex,
  toHsv,
  toOklch,
} from "./color";

/** Reads a color that must be valid. */
const color = (text: string) => {
  const parsed = parseColor(text);
  if (!parsed) throw new Error(`Can't read ${text}`);
  return parsed;
};

/** Reads a color and writes it as HEX. */
const hex = (text: string) => toHex(color(text));

describe("parseColor", () => {
  it("reads every HEX length, with or without #", () => {
    expect(hex("#f80")).toBe("#ff8800");
    expect(hex("F80")).toBe("#ff8800");
    expect(hex("#ff880080")).toBe("#ff880080");
    expect(hex("#f808")).toBe("#ff880088");
  });

  it("reads functions in old and new syntax", () => {
    expect(hex("rgb(255, 136, 0)")).toBe("#ff8800");
    expect(hex("rgba(255 136 0 / 50%)")).toBe("#ff880080");
    expect(hex("rgb(100% 0% 0%)")).toBe("#ff0000");
    expect(hex("hsl(120deg 100% 25%)")).toBe("#008000");
    expect(hex("hsl(0.5turn, 100%, 50%)")).toBe("#00ffff");
    expect(hex("hsv(120, 100%, 50%)")).toBe("#008000");
    expect(hex("hwb(0 100% 100%)")).toBe("#808080");
    expect(hex("cmyk(0%, 100%, 100%, 0%)")).toBe("#ff0000");
    expect(hex("255, 136, 0")).toBe("#ff8800");
  });

  it("matches the OKLCH and OKLab examples of the CSS Color 4 spec", () => {
    // Both come from the spec; the first is a dark red and the others are the CSS color green.
    expect(hex("oklch(40.1% 0.123 21.57)")).toBe("#7d2429");
    expect(hex("oklch(51.975% 0.17686 142.495)")).toBe("#008000");
    expect(hex("oklab(51.975% -0.1403 0.10768)")).toBe("#008000");
  });

  it("reads names and rejects anything else", () => {
    expect(hex("RebeccaPurple")).toBe("#663399");
    expect(color("transparent").alpha).toBe(0);
    for (const bad of [
      "",
      "#12",
      "#12345",
      "constructor",
      "rgb(1 2)",
      "rgb(a b c)",
      "hsl(1 2% 3% 4 5)",
      "blurple",
    ])
      expect(parseColor(bad)).toBeUndefined();
  });
});

describe("conversions", () => {
  it("writes each format", () => {
    const blue = color("#1d4ed8");
    expect(formatRgb(blue)).toBe("rgb(29 78 216)");
    expect(formatHsl(blue)).toBe("hsl(224.3 76.3% 48%)");
    expect(formatHwb(blue)).toBe("hwb(224.3 11.4% 15.3%)");
    expect(formatOklch(blue)).toBe("oklch(0.488 0.217 264.4)");
    expect(formatRgb(color("#1d4ed880"))).toBe("rgb(29 78 216 / 0.5)");
  });

  it("gives greys no hue", () => {
    expect(formatOklch(color("#ffffff"))).toBe("oklch(1 0 0)");
    expect(toHsv(color("#000"))).toEqual([0, 0, 0]);
    expect(toCmyk(color("#000"))).toEqual([0, 0, 0, 1]);
  });

  it("returns to the same HEX after a trip through OKLCH", () => {
    for (const value of ["#ff0000", "#00ff00", "#0000ff", "#123456", "#fefefe"])
      expect(toHex(fromOklch(toOklch(color(value))))).toBe(value);
  });

  it("keeps lightness and hue when a color is too vivid for the screen", () => {
    const vivid = { l: 0.7, c: 0.4, h: 150 };
    expect(inSrgb(vivid)).toBe(false);
    const mapped = toOklch(fromOklch(vivid));
    expect(mapped.l).toBeCloseTo(0.7, 2);
    expect(mapped.h).toBeCloseTo(150, 0);
    expect(mapped.c).toBeLessThan(0.4);
  });
});

describe("contrast", () => {
  it("matches known WCAG ratios", () => {
    expect(contrastRatio(color("#000"), color("#fff"))).toBeCloseTo(21);
    expect(formatRatio(contrastRatio(color("#777"), color("#fff")))).toBe(
      "4.47:1",
    );
    expect(formatRatio(contrastRatio(color("#767676"), color("#fff")))).toBe(
      "4.54:1",
    );
  });

  it("never rounds a fail up to a pass", () => {
    expect(formatRatio(4.4999)).toBe("4.49:1");
    expect(formatRatio(4.5)).toBe("4.50:1");
  });

  it("picks readable text", () => {
    expect(readableOn(color("yellow"))).toBe("#000000");
    expect(readableOn(color("navy"))).toBe("#ffffff");
  });
});

describe("nearestName", () => {
  it("finds exact and close names", () => {
    expect(nearestName(color("#ff6347"))).toEqual({
      name: "tomato",
      exact: true,
    });
    expect(nearestName(color("#fe6448"))).toEqual({
      name: "tomato",
      exact: false,
    });
  });
});
