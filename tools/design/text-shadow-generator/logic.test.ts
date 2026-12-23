import { describe, expect, it } from "vitest";

import {
  depthLayers,
  glowLayers,
  outlineLayers,
  textShadowCss,
  textShadowValue,
} from "./logic";

describe("text shadow", () => {
  it("writes the CSS and leaves out a blur of zero", () => {
    expect(
      textShadowCss("#ffffff", [
        { x: 2, y: 2, blur: 0, color: "#000000", opacity: 50 },
      ]),
    ).toBe("color: #ffffff;\ntext-shadow: 2px 2px rgb(0 0 0 / 50%);");
    expect(textShadowValue([])).toBe("none");
  });

  it("widens a glow in three steps", () => {
    expect(
      glowLayers({ size: 40, strength: 80, color: "#ff00aa" }).map(
        ({ blur }) => blur,
      ),
    ).toEqual([8, 20, 40]);
  });

  it("stacks one layer per pixel of depth and fades to the end color", () => {
    const layers = depthLayers({
      length: 10,
      angle: 90,
      color: "#ff0000",
      end: "#0000ff",
    });
    expect(layers).toHaveLength(10);
    expect(layers[0]).toMatchObject({ x: 0, y: 1, color: "#ff0000" });
    expect(layers[9]).toMatchObject({ x: 0, y: 10, color: "#0000ff" });
    expect(
      depthLayers({ length: 1, angle: 0, color: "#ff0000", end: "#0000ff" })[0]
        .color,
    ).toBe("#ff0000");
  });

  it("uses more copies for a wider outline, never more than a pixel apart", () => {
    expect(outlineLayers({ width: 1, color: "#000000" })).toHaveLength(8);
    for (const width of [1, 2, 3.5, 6]) {
      const [a, b] = outlineLayers({ width, color: "#000000" });
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(1);
    }
  });
});
