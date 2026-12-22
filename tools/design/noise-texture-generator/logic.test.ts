import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/developer/_kit/xml";

import { noiseCss, noiseSvg, type NoiseSettings } from "./logic";

const BASE: NoiseSettings = {
  fineness: 7,
  strength: 40,
  colorful: false,
  blend: "soft-light",
  from: "#0f766e",
  to: "#fde68a",
  angle: 135,
};

describe("noise", () => {
  it("draws valid SVG with twenty matrix values", () => {
    for (const colorful of [true, false]) {
      const svg = noiseSvg({ ...BASE, colorful });
      expect(parseXml(svg).ok).toBe(true);
      expect(/values="([^"]+)"/.exec(svg)?.[1].split(" ")).toHaveLength(20);
    }
  });

  it("keeps mid grey in the middle, so blending doesn't change the brightness", () => {
    const row = /values="([^"]+)"/.exec(noiseSvg(BASE))![1].split(" ");
    expect(Number(row[0]) * 0.5 + Number(row[4])).toBeCloseTo(0.5);
  });

  it("leaves out what isn't needed", () => {
    const css = noiseCss({ ...BASE, to: BASE.from, blend: "normal" });
    expect(css).not.toContain("gradient");
    expect(css).not.toContain("blend");
    expect(noiseCss(BASE)).toContain("linear-gradient(135deg");
  });

  it("blends the grain only, not the gradient below it", () => {
    expect(noiseCss(BASE)).toContain("blend-mode: soft-light, normal;");
    expect(noiseCss({ ...BASE, to: BASE.from })).toContain(
      "blend-mode: soft-light;",
    );
  });

  it("stays small enough to paste into a stylesheet", () => {
    expect(noiseCss(BASE).length).toBeLessThan(1000);
  });
});
