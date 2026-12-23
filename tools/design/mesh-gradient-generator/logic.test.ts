import { describe, expect, it } from "vitest";

import { parseColor, toOklch } from "@/lib/color";

import {
  meshCss,
  moveSpot,
  shiftLightness,
  shuffleMesh,
  type Mesh,
} from "./logic";

const MESH: Mesh = {
  background: "#ffffff",
  spots: [{ x: 10, y: 20, color: "#ff8800", reach: 50 }],
};

describe("mesh gradient", () => {
  it("writes CSS that fades to the same color", () => {
    expect(meshCss(MESH)).toBe(
      "background-color: #ffffff;\nbackground-image:\n  radial-gradient(at 10% 20%, #ff8800 0%, #ff880000 50%);",
    );
  });

  it("keeps spots on the picture", () => {
    expect(moveSpot(MESH.spots[0], -5, 120.4)).toMatchObject({ x: 0, y: 100 });
  });

  it("shuffles within limits at both ends of the random range", () => {
    for (const value of [0, 0.5, 0.999]) {
      const mesh = shuffleMesh(5, () => value);
      expect(mesh.spots).toHaveLength(5);
      for (const { x, y, color } of mesh.spots) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(100);
        expect(y).toBeLessThanOrEqual(100);
        expect(color).toMatch(/^#[\da-f]{6}$/);
      }
    }
  });

  it("darkens every color", () => {
    const { spots } = shiftLightness(MESH, -0.2);
    expect(toOklch(parseColor(spots[0].color)!).l).toBeLessThan(
      toOklch(parseColor("#ff8800")!).l,
    );
  });
});
