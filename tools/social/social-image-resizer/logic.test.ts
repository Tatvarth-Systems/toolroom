import { describe, expect, it } from "vitest";

import { IMAGE_SIZES } from "../_kit/image-sizes";
import { cropAround, recipeFor, withLimit } from "./logic";

const PHOTO = { width: 3000, height: 2000 };

describe("cropAround", () => {
  it("puts the spot in the middle where there is room", () => {
    expect(
      cropAround(PHOTO, { width: 1080, height: 1080 }, { x: 0.5, y: 0.5 }),
    ).toEqual({ x: 500, y: 0, width: 2000, height: 2000 });
  });

  it("stops at the edges", () => {
    const square = { width: 1080, height: 1080 };
    expect(cropAround(PHOTO, square, { x: 0, y: 0 }).x).toBe(0);
    expect(cropAround(PHOTO, square, { x: 1, y: 1 }).x).toBe(1000);
  });

  it("stays inside the picture and keeps the shape for every size", () => {
    for (const size of IMAGE_SIZES)
      for (const spot of [
        { x: 0, y: 1 },
        { x: 0.31, y: 0.77 },
      ]) {
        const { x, y, width, height } = cropAround(PHOTO, size, spot);
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(x + width).toBeLessThanOrEqual(PHOTO.width);
        expect(y + height).toBeLessThanOrEqual(PHOTO.height);
        expect(
          Math.abs(width / height / (size.width / size.height) - 1),
        ).toBeLessThan(0.01);
      }
  });
});

describe("recipeFor", () => {
  const banner = IMAGE_SIZES.find(({ id }) => id === "youtube-banner")!;

  it("gives the exact pixels", () => {
    expect(
      recipeFor(banner, { x: 0, y: 0, width: 16, height: 9 }, "jpg"),
    ).toMatchObject({
      crop: { width: 16 },
      resize: { width: 2560, height: 1440, enlarge: true },
    });
  });

  it("keeps the pixels when a file has to get smaller", () => {
    const recipe = recipeFor(banner, undefined, "jpg");
    expect(recipe.limit).toBeUndefined();
    expect(withLimit(recipe, 6_000_000)).toEqual({
      ...recipe,
      limit: { most: 6_000_000, keepPixels: true },
    });
  });

  it("puts the whole picture on blurred edges without a crop", () => {
    const { crop, dress } = recipeFor(banner, undefined, "png");
    expect(crop).toBeUndefined();
    expect(dress?.backdrop?.ratio).toBeCloseTo(16 / 9);
  });
});
