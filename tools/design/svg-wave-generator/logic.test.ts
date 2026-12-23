import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/developer/_kit/xml";

import { waveCss, waveSvg, type WaveSettings } from "./logic";

const BASE: WaveSettings = {
  edge: "smooth",
  height: 240,
  layers: 3,
  hills: 3,
  wildness: 60,
  back: "#99f6e4",
  front: "#0f766e",
  flipped: false,
  seed: 7,
};

/** Returns the first and the last height of every layer. */
const ends = (svg: string) =>
  [...svg.matchAll(/ d="M0 ([\d.-]+)(.*?)V[\d.-]+H0z"/g)].map(
    ([, first, line]) => [first, line.match(/([\d.-]+)$/)![1]],
  );

describe("waveSvg", () => {
  it("draws valid SVG inside the picture for all settings", () => {
    for (const edge of ["smooth", "peaks", "steps"] as const)
      for (const layers of [1, 3, 6])
        for (const wildness of [0, 100])
          for (const flipped of [false, true]) {
            const svg = waveSvg({ ...BASE, edge, layers, wildness, flipped });
            expect(parseXml(svg).ok).toBe(true);
            expect(svg.match(/<path/g)).toHaveLength(layers);
            expect(svg).not.toMatch(/NaN|undefined| -\d/);
          }
  });

  it("starts and ends at the same height, so copies fit side by side", () => {
    for (const edge of ["smooth", "peaks", "steps"] as const) {
      const pairs = ends(waveSvg({ ...BASE, edge }));
      expect(pairs).toHaveLength(3);
      for (const [first, last] of pairs) expect(last).toBe(first);
    }
  });

  it("gives the same shape for the same seed only", () => {
    expect(waveSvg(BASE)).toBe(waveSvg(BASE));
    expect(waveSvg(BASE)).not.toBe(waveSvg({ ...BASE, seed: 8 }));
  });

  it("runs from the back color to the front color", () => {
    const colors = [...waveSvg(BASE).matchAll(/fill="(#\w+)"/g)].map(
      ([, color]) => color,
    );
    expect([colors[0], colors[2]]).toEqual(["#99f6e4", "#0f766e"]);
  });
});

describe("waveCss", () => {
  it("sits at the bottom, or at the top when flipped", () => {
    expect(waveCss(BASE)).toContain("background-position: bottom;");
    expect(waveCss({ ...BASE, flipped: true })).toContain(
      "background-position: top;",
    );
  });
});
