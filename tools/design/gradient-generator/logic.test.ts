import { describe, expect, it } from "vitest";

import {
  addStop,
  denseStops,
  gradientCss,
  mixColors,
  readGradient,
  reverseStops,
  writeGradient,
  type Gradient,
} from "./logic";

const BASE: Gradient = {
  shape: "linear",
  angle: 90,
  x: 50,
  y: 50,
  mix: "srgb",
  stops: [
    { color: "#0000ff", at: 0 },
    { color: "#ffff00", at: 100 },
  ],
};

describe("gradientCss", () => {
  it("writes each shape", () => {
    expect(gradientCss(BASE)).toBe(
      "background: linear-gradient(90deg, #0000ff 0%, #ffff00 100%);",
    );
    expect(gradientCss({ ...BASE, shape: "radial" })).toContain(
      "radial-gradient(circle at 50% 50%, #0000ff 0%",
    );
    expect(gradientCss({ ...BASE, shape: "conic" })).toContain(
      "conic-gradient(from 90deg at 50% 50%, #0000ff 0%",
    );
  });

  it("puts a fallback before the newer syntax", () => {
    expect(gradientCss({ ...BASE, mix: "oklab" }).split("\n")).toEqual([
      "background: linear-gradient(90deg, #0000ff 0%, #ffff00 100%);",
      "background: linear-gradient(90deg in oklab, #0000ff 0%, #ffff00 100%);",
    ]);
  });
});

describe("mixing", () => {
  it("goes grey in sRGB but not in OKLCH", () => {
    expect(mixColors("#0000ff", "#ffff00", 0.5, "srgb")).toBe("#808080");
    expect(mixColors("#0000ff", "#ffff00", 0.5, "oklch")).not.toMatch(
      /^#(..)\1\1$/,
    );
  });

  it("keeps the ends unchanged", () => {
    for (const mix of ["srgb", "oklab", "oklch"] as const) {
      expect(mixColors("#12ab9f", "#fe8800", 0, mix)).toBe("#12ab9f");
      expect(mixColors("#12ab9f", "#fe8800", 1, mix)).toBe("#fe8800");
    }
  });

  it("adds steps for the canvas only when needed", () => {
    expect(denseStops(BASE)).toHaveLength(2);
    const dense = denseStops({ ...BASE, mix: "oklab" });
    expect(dense).toHaveLength(25);
    expect(dense.at(-1)).toEqual({ color: "#ffff00", at: 100 });
  });
});

describe("editing stops", () => {
  it("adds a stop in the widest gap", () => {
    const stops = [
      { color: "#000000", at: 0 },
      { color: "#ffffff", at: 20 },
      { color: "#000000", at: 100 },
    ];
    expect(addStop({ ...BASE, stops })[2]).toEqual({
      color: "#808080",
      at: 60,
    });
  });

  it("turns the order around", () => {
    expect(
      reverseStops([
        { color: "#a00000", at: 10 },
        { color: "#b00000", at: 100 },
      ]),
    ).toEqual([
      { color: "#b00000", at: 0 },
      { color: "#a00000", at: 90 },
    ]);
  });
});

describe("page address", () => {
  it("survives a round trip and rejects anything else", () => {
    expect(readGradient(writeGradient(BASE))).toEqual(BASE);
    for (const bad of [
      "",
      "gradient=",
      "gradient=linear_90_50_50_srgb_0000ff-0",
      "gradient=linear_999_50_50_srgb_0000ff-0_ffff00-100",
      "gradient=square_90_50_50_srgb_0000ff-0_ffff00-100",
      "gradient=linear_90_50_50_srgb_0000ff-0_url(x)-100",
    ])
      expect(readGradient(bad)).toBeUndefined();
  });
});
