import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/developer/_kit/xml";

import {
  blobSvg,
  blobValue,
  cornersValue,
  innerCorners,
  randomBlob,
} from "./logic";

describe("cornersValue", () => {
  it("writes as few values as CSS needs", () => {
    expect(cornersValue([16, 16, 16, 16], "px")).toBe("16px");
    expect(cornersValue([0, 40, 0, 40], "px")).toBe("0 40px");
    expect(cornersValue([8, 0, 4, 0], "px")).toBe("8px 0 4px");
    expect(cornersValue([20, 20, 20, 4], "px")).toBe("20px 20px 20px 4px");
    expect(cornersValue([50, 50, 50, 50], "%")).toBe("50%");
  });
});

describe("innerCorners", () => {
  it("subtracts the gap and never goes below zero", () => {
    expect(innerCorners([24, 24, 8, 0], 12)).toEqual([12, 12, 0, 0]);
  });
});

describe("blob", () => {
  const blob = { top: 30, right: 40, bottom: 60, left: 70 };

  it("lets the curves of every side add up to the whole side", () => {
    expect(blobValue(blob)).toBe("30% 70% 40% 60% / 70% 40% 60% 30%");
    expect(blobValue({ top: 50, right: 50, bottom: 50, left: 50 })).toBe(
      "50% / 50%",
    );
  });

  it("draws the same shape as SVG", () => {
    const svg = blobSvg(blob, 200, 100, "#0f766e");
    expect(parseXml(svg).ok).toBe(true);
    expect(svg).toContain(
      "M0 70A60 70 0 0 1 60 0A140 40 0 0 1 200 40A80 60 0 0 1 120 100A120 30 0 0 1 0 70z",
    );
  });

  it("keeps random blobs round", () => {
    for (const value of [0, 0.5, 0.999])
      for (const side of Object.values(randomBlob(() => value))) {
        expect(side).toBeGreaterThanOrEqual(25);
        expect(side).toBeLessThanOrEqual(75);
      }
  });
});
