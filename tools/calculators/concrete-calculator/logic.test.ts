import { describe, expect, it } from "vitest";

import {
  CU_M_PER_CU_FT,
  CU_M_PER_CU_YD,
} from "../gravel-and-mulch-calculator/logic";
import {
  BAGS,
  CONCRETE_DENSITY,
  countBags,
  mixFor,
  postFits,
  volumeOf,
} from "./logic";

const FT = 0.3048;
const IN = 0.0254;

/** Returns the cubic metres of a slab from feet and inches. */
const slab = (length: number, width: number, inches: number) =>
  volumeOf("slab", { a: length * FT, b: width * FT, c: inches * IN });

describe("volumeOf", () => {
  it("matches the slab in the article", () => {
    expect(slab(10, 10, 4) / CU_M_PER_CU_FT).toBeCloseTo(33.33, 2);
    expect(slab(10, 10, 4) / CU_M_PER_CU_YD).toBeCloseTo(1.23, 2);
    expect(volumeOf("slab", { a: 3, b: 3, c: 0.1 })).toBeCloseTo(0.9, 8);
  });

  it("takes the post out of the hole", () => {
    const hole = volumeOf("post", { a: 10 * IN, b: 30 * IN, c: 3.5 * IN });
    expect(hole / CU_M_PER_CU_FT).toBeCloseTo(1.15, 2);
    expect(countBags(hole, "lb50")).toBe(4);
    expect(countBags(hole, "lb80")).toBe(2);
    expect(postFits(10, 3.5)).toBe(true);
    expect(postFits(10, 7.1)).toBe(false);
  });

  it("stacks steps on each other", () =>
    // One, two and three blocks of 1 × 0.2 × 0.3 m.
    expect(volumeOf("steps", { a: 1, b: 0.2, c: 0.3, d: 3 })).toBeCloseTo(
      0.36,
      8,
    ));

  it("knows a column", () =>
    expect(volumeOf("column", { a: 2, b: 1 })).toBeCloseTo(Math.PI, 8));
});

describe("countBags", () => {
  // The table in the article.
  it.each([
    [10, 10, 4, "1.36", 62, 82],
    [10, 10, 6, "2.04", 92, 123],
    [12, 12, 4, "1.96", 88, 118],
    [20, 20, 4, "5.43", 245, 326],
    [24, 24, 4, "7.82", 352, 470],
  ])("%d × %d ft, %d in", (length, width, inches, yards, big, small) => {
    const volume = slab(length, width, inches) * 1.1;
    expect((volume / CU_M_PER_CU_YD).toFixed(2)).toBe(yards);
    expect(countBags(volume, "lb80")).toBe(big);
    expect(countBags(volume, "lb60")).toBe(small);
  });

  it("gives the bags in a yard and a cubic metre", () => {
    expect(countBags(CU_M_PER_CU_YD, "lb80")).toBe(45);
    expect(countBags(CU_M_PER_CU_YD, "lb60")).toBe(60);
    expect(countBags(CU_M_PER_CU_YD, "lb40")).toBe(90);
    expect(countBags(1, "kg20")).toBe(110);
    expect(countBags(1, "kg25")).toBe(84);
    expect(countBags(0.99, "kg20")).toBe(109);
    expect(countBags(slab(10, 10, 4), "lb80")).toBe(56);
    expect(countBags(CU_M_PER_CU_YD / 2, "lb80")).toBe(23);
  });

  it("lists every bag with a volume", () => {
    for (const { volume } of BAGS) expect(volume).toBeGreaterThan(0);
  });
});

describe("mixFor", () => {
  it("matches the mix in the article", () => {
    const { cement, bags, sand, stone } = mixFor(1, "1:1.5:3", "50");
    expect(cement).toBeCloseTo(403.2, 1);
    expect(bags).toBe(9);
    expect(sand).toBeCloseTo(0.42, 8);
    expect(stone).toBeCloseTo(0.84, 8);
  });

  it("weighs what the FAQ says", () => {
    expect(CONCRETE_DENSITY).toBeCloseTo(2323, 0);
    expect((CONCRETE_DENSITY * CU_M_PER_CU_YD) / 907.18474).toBeCloseTo(
      1.96,
      2,
    );
  });
});
