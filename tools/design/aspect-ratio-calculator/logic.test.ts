import { describe, expect, it } from "vitest";

import {
  cropTo,
  frameFor,
  NAMED,
  nearest,
  otherSide,
  simplify,
  type Size,
} from "./logic";

/** Shortens writing a size. */
const size = (width: number, height: number): Size => ({ width, height });

describe("simplify", () => {
  it("finds the smallest whole numbers", () => {
    expect(simplify(size(1920, 1080))).toEqual(size(16, 9));
    expect(simplify(size(2560, 1080))).toEqual(size(64, 27));
    expect(simplify(size(1.85, 1))).toEqual(size(37, 20));
    expect(simplify(size(8.5, 11))).toEqual(size(17, 22));
    expect(simplify(size(7, 7))).toEqual(size(1, 1));
  });
});

describe("nearest", () => {
  it("recognises exact and near shapes", () => {
    expect(nearest(size(4032, 3024))).toMatchObject({
      shape: { name: "4:3" },
      off: 0,
    });
    expect(nearest(size(1366, 768))).toMatchObject({
      shape: { name: "16:9" },
      off: 0.05,
    });
    for (const shape of NAMED) expect(nearest(shape).shape).toBe(shape);
  });

  it("lists shapes from narrow to wide", () => {
    const ratios = NAMED.map(({ width, height }) => width / height);
    expect(ratios).toEqual(ratios.toSorted((a, b) => a - b));
  });
});

describe("otherSide", () => {
  it("keeps the shape", () => {
    expect(otherSide(size(1920, 1080), "width", 1280, false)).toBe(720);
    expect(otherSide(size(1920, 1080), "height", 480, false)).toBe(853);
    expect(otherSide(size(1920, 1080), "height", 480, true)).toBe(854);
  });
});

describe("changing the shape", () => {
  it("crops the longer direction", () => {
    expect(cropTo(size(4000, 3000), size(1, 1))).toEqual({
      ...size(3000, 3000),
      across: 1000,
      down: 0,
    });
    expect(cropTo(size(4000, 3000), size(16, 9))).toEqual({
      ...size(4000, 2250),
      across: 0,
      down: 750,
    });
  });

  it("adds bars in the other direction", () => {
    expect(frameFor(size(1080, 1920), size(16, 9))).toEqual({
      ...size(3413, 1920),
      across: 2333,
      down: 0,
    });
    expect(frameFor(size(1920, 1080), size(16, 9))).toMatchObject({
      across: 0,
      down: 0,
    });
  });
});
