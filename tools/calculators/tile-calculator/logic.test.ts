import { describe, expect, it } from "vitest";

import { SQ_M_PER_SQ_FT } from "../_kit/room";
import { countTiles, TILE_SIZES } from "./logic";

const ROOM = {
  area: 120 * SQ_M_PER_SQ_FT,
  tileLength: 600,
  tileWidth: 600,
  gap: 2,
  wastePercent: 10,
};

describe("countTiles", () => {
  it("matches the room in the article", () => {
    const answer = countTiles({ ...ROOM, tilesPerBox: 4 });
    expect(answer.each).toBeCloseTo(0.3624, 4);
    expect(answer.exact).toBeCloseTo(30.8, 1);
    expect(answer).toMatchObject({ tiles: 34, boxes: 9, bought: 36 });
  });

  // The table in the article.
  it.each([
    [300, 300, 113],
    [300, 600, 57],
    [600, 600, 29],
    [800, 800, 16],
    [600, 1200, 15],
  ])("%d × %d mm for 100 sq ft", (tileLength, tileWidth, tiles) =>
    expect(
      countTiles({ ...ROOM, area: 100 * SQ_M_PER_SQ_FT, tileLength, tileWidth })
        .tiles,
    ).toBe(tiles),
  );

  it("doesn't add a tile to an exact fit", () => {
    expect(
      countTiles({
        area: 3.6,
        tileLength: 600,
        tileWidth: 600,
        gap: 0,
        wastePercent: 10,
      }),
    ).toMatchObject({ tiles: 11, boxes: undefined, bought: 11 });
  });

  it("backs the note on 2 × 2 tiles", () => {
    const real = (100 * SQ_M_PER_SQ_FT) / 0.36;
    expect(real - 25).toBeCloseTo(0.8, 1);
  });

  it("has readable preset sizes", () => {
    for (const { value } of TILE_SIZES)
      if (value !== "custom") expect(value).toMatch(/^\d+x\d+$/);
  });
});
