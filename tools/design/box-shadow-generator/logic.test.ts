import { describe, expect, it } from "vitest";

import { shadowCss, shadowValue, softLayers, type ShadowLayer } from "./logic";

const LAYER: ShadowLayer = {
  x: 0,
  y: 4,
  blur: 12,
  spread: 0,
  color: "#000000",
  opacity: 20,
  inset: false,
};

describe("box shadow", () => {
  it("writes a layer and leaves out a spread of zero", () => {
    expect(shadowCss([LAYER])).toBe("box-shadow: 0 4px 12px rgb(0 0 0 / 20%);");
    expect(
      shadowCss([{ ...LAYER, spread: -2, inset: true, opacity: 100 }]),
    ).toBe("box-shadow: inset 0 4px 12px -2px #000000;");
  });

  it("puts several layers on lines of their own", () => {
    expect(shadowCss([LAYER, LAYER]).split("\n")).toHaveLength(3);
    expect(shadowValue([LAYER, LAYER])).not.toContain("\n");
    expect(shadowCss([])).toBe("box-shadow: none;");
  });
});

describe("softLayers", () => {
  const soft = { height: 50, strength: 30, sideways: 0, color: "#000000" };

  it("grows in distance and blur, and ends at the chosen height", () => {
    const layers = softLayers(soft);
    expect(layers.map(({ y }) => y)).toEqual([2, 8, 18, 32, 50]);
    expect(layers.map(({ blur }) => blur)).toEqual([4, 16, 36, 64, 100]);
    expect(layers.reduce((sum, { opacity }) => sum + opacity, 0)).toBe(30);
  });

  it("falls to either side", () => {
    expect(softLayers({ ...soft, sideways: 50 }).at(-1)?.x).toBe(25);
    expect(softLayers({ ...soft, sideways: -50 }).at(-1)?.x).toBe(-25);
  });
});
