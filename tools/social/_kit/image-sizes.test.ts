import { describe, expect, it } from "vitest";

import { fitTo, IMAGE_SIZES, shapeText } from "./image-sizes";

describe("IMAGE_SIZES", () => {
  it("names each size once", () => {
    const ids = IMAGE_SIZES.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives a source for every official size, and none for the others", () => {
    for (const { id, basis, source } of IMAGE_SIZES)
      expect(Boolean(source), id).toBe(basis === "official");
  });

  it("only rounds square pictures", () => {
    for (const { id, isRound, width, height } of IMAGE_SIZES)
      if (isRound) expect(width, id).toBe(height);
  });
});

describe("shapeText", () => {
  it("uses small whole numbers where there are some", () => {
    expect(shapeText({ width: 1080, height: 1350 })).toBe("4:5");
    expect(shapeText({ width: 3840, height: 2160 })).toBe("16:9");
    expect(shapeText({ width: 1500, height: 500 })).toBe("3:1");
  });

  it("uses a decimal otherwise", () => {
    expect(shapeText({ width: 1080, height: 566 })).toBe("1.91:1");
    expect(shapeText({ width: 1200, height: 630 })).toBe("1.9:1");
    expect(shapeText({ width: 420, height: 654 })).toBe("1:1.56");
  });
});

describe("fitTo", () => {
  it("cuts the sides of a wide picture", () => {
    const { cut, edges, scale } = fitTo(
      { width: 2000, height: 1000 },
      { width: 500, height: 500 },
    );
    expect(cut).toBeCloseTo(0.5);
    expect(edges).toBe("left and right");
    expect(scale).toBe(0.5);
  });

  it("cuts the top and bottom of a tall one and tells how much it grows", () => {
    const { cut, edges, scale } = fitTo(
      { width: 400, height: 800 },
      { width: 800, height: 800 },
    );
    expect(cut).toBeCloseTo(0.5);
    expect(edges).toBe("top and bottom");
    expect(scale).toBe(2);
  });

  it("ignores a difference of a rounded pixel", () => {
    expect(
      fitTo({ width: 1081, height: 1350 }, { width: 1080, height: 1350 }),
    ).toMatchObject({ cut: 0 });
  });
});
