import { describe, expect, it } from "vitest";

import { coveredShare, SAFE_ZONES, SCREEN } from "./safe-zones";

/** Gives the covered parts of one app. */
const partsOf = (id: string) =>
  SAFE_ZONES.find((zone) => zone.id === id)!.parts;

describe("SAFE_ZONES", () => {
  it("stays on the screen", () => {
    for (const { id, parts } of SAFE_ZONES)
      for (const { x, y, width, height } of parts) {
        expect(Math.min(x, y), id).toBeGreaterThanOrEqual(0);
        expect(x + width, id).toBeLessThanOrEqual(SCREEN.width);
        expect(y + height, id).toBeLessThanOrEqual(SCREEN.height);
      }
  });

  it("keeps Google's figures for YouTube", () => {
    const free = { x: 48, y: 288, width: 840, height: 960 };
    expect(coveredShare(free, partsOf("shorts"))).toBe(0);
    const share = coveredShare({ x: 0, y: 0, ...SCREEN }, partsOf("shorts"));
    expect(share).toBeCloseTo(1 - (840 * 960) / (1080 * 1920));
  });

  it("covers in all apps together whatever one of them covers", () => {
    const all = partsOf("all");
    for (const { parts } of SAFE_ZONES)
      for (const part of parts) expect(coveredShare(part, all)).toBeCloseTo(1);
  });

  it("leaves a place that is free everywhere", () => {
    expect(
      coveredShare({ x: 120, y: 288, width: 660, height: 950 }, partsOf("all")),
    ).toBe(0);
  });
});

describe("coveredShare", () => {
  it("counts overlapping parts once", () => {
    const area = { x: 0, y: 0, width: 100, height: 100 };
    const half = { x: 0, y: 0, width: 50, height: 100 };
    expect(coveredShare(area, [half, half])).toBe(0.5);
    expect(
      coveredShare(area, [half, { x: 25, y: 0, width: 50, height: 100 }]),
    ).toBe(0.75);
    expect(coveredShare(area, [])).toBe(0);
  });
});
