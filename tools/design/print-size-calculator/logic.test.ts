import { describe, expect, it } from "vitest";

import {
  judge,
  layPaper,
  neededPpi,
  PAPERS,
  pixelsFor,
  placeOn,
  sizeAtPpi,
  withBleed,
  writeSize,
} from "./logic";

const a4 = PAPERS.find(({ value }) => value === "a4")!;
const phone = { width: 4032, height: 3024 };

describe("density", () => {
  it("knows how fine a print must be", () => {
    expect(Math.round(neededPpi(30))).toBe(291);
    expect(Math.round(neededPpi(100))).toBe(87);
    expect(Math.round(neededPpi(200))).toBe(44);
  });

  it("judges by distance", () => {
    expect(judge(300, 30)).toBe("sharp");
    expect(judge(200, 30)).toBe("good");
    expect(judge(120, 30)).toBe("soft");
    expect(judge(72, 30)).toBe("coarse");
    expect(judge(72, 200)).toBe("sharp");
  });
});

describe("pixelsFor", () => {
  it("matches the usual tables", () => {
    expect(pixelsFor(a4, 300)).toEqual({ width: 2481, height: 3508 });
    expect(pixelsFor({ width: 101.6, height: 152.4 }, 300)).toEqual({
      width: 1200,
      height: 1800,
    });
  });
});

describe("placeOn", () => {
  const paper = layPaper(a4, phone, false);

  it("turns the paper like the picture", () => {
    expect(paper).toEqual({ width: 297, height: 210 });
    expect(layPaper(a4, phone, true)).toEqual({ width: 210, height: 297 });
  });

  it("fills the paper and cuts the rest", () => {
    const print = placeOn(phone, paper, "fill");
    expect(print.ppi).toBeCloseTo(344.8, 1);
    expect(print.picture.height).toBeCloseTo(222.75, 2);
    expect(print.cut).toBe(5.7);
  });

  it("shows everything and leaves a border", () => {
    const print = placeOn(phone, paper, "fit");
    expect(print.ppi).toBeCloseTo(365.8, 1);
    expect(print.picture).toMatchObject({ width: 280, height: 210 });
    expect(print.cut).toBe(0);
  });
});

describe("sizes", () => {
  it("writes them in every unit", () => {
    const size = sizeAtPpi({ width: 3000, height: 2000 }, 300);
    expect(writeSize(size, "in")).toBe("10 × 6.7 in");
    expect(writeSize(size, "cm")).toBe("25.4 × 16.9 cm");
    expect(writeSize(withBleed(size, 3), "mm")).toBe("260 × 175 mm");
  });
});
