import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/developer/_kit/xml";

import {
  areaSvg,
  patternCss,
  PATTERNS,
  tileSvg,
  type PatternSettings,
} from "./logic";

const BASE: PatternSettings = {
  pattern: "dots",
  size: 24,
  weight: 4,
  color: "#1c1917",
  background: "#fafaf9",
  opacity: 100,
};

describe("patterns", () => {
  it("draw valid SVG at every size and weight", () => {
    for (const { value } of PATTERNS)
      for (const [size, weight] of [
        [8, 1],
        [24, 40],
        [120, 3],
      ]) {
        const settings = { ...BASE, pattern: value, size, weight };
        for (const svg of [tileSvg(settings), areaSvg(settings, 100, 50)]) {
          expect(parseXml(svg).ok, value).toBe(true);
          expect(svg).not.toMatch(/NaN|undefined/);
        }
      }
  });

  it("uses gradients where they are enough", () => {
    expect(patternCss(BASE)).toEqual({
      css: "background-color: #fafaf9;\nbackground-image: radial-gradient(circle, #1c1917 2px, transparent 2.5px);\nbackground-size: 24px 24px;",
      usesSvg: false,
    });
    expect(patternCss({ ...BASE, pattern: "waves" }).usesSvg).toBe(true);
  });

  it("keeps stripes as wide as chosen, and fills the area when they touch", () => {
    const stripes = { ...BASE, pattern: "stripes", size: 40 } as const;
    expect(patternCss({ ...stripes, weight: 3 }).css).toContain(
      "repeating-linear-gradient(135deg, #1c1917 0 2.5px, transparent 3px 27.78px, #1c1917 28.28px)",
    );
    expect(patternCss({ ...stripes, weight: 30 }).css).toContain(
      "linear-gradient(#1c1917, #1c1917)",
    );
  });

  it("avoids darker crossings in a see-through grid", () => {
    expect(patternCss({ ...BASE, pattern: "grid" }).usesSvg).toBe(false);
    expect(patternCss({ ...BASE, pattern: "grid", opacity: 50 }).usesSvg).toBe(
      true,
    );
  });

  it("writes opacity into both kinds of code", () => {
    expect(patternCss({ ...BASE, opacity: 50 }).css).toContain("#1c191780");
    expect(tileSvg({ ...BASE, opacity: 50 })).toContain('opacity="0.5"');
  });

  it("escapes the SVG so it is safe inside url()", () => {
    const { css } = patternCss({ ...BASE, pattern: "plus" });
    expect(css.match(/url\("([^"]*)"\)/)?.[1]).not.toMatch(/[#<>]/);
  });
});
