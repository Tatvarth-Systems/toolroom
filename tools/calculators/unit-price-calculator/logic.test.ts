import { describe, expect, it } from "vitest";

import { MEASURES, rankProducts } from "./logic";

describe("rankProducts", () => {
  it("ranks the coffee in the article", () => {
    const ranked = rankProducts([
      { price: 68, size: 250, packs: 1 },
      { price: 240, size: 1000, packs: 1 },
      { price: 195, size: 250, packs: 3 },
    ]);
    expect(ranked.map(({ index }) => index)).toEqual([1, 2, 0]);
    expect(ranked.map(({ unitPrice }) => Math.round(unitPrice * 1000))).toEqual(
      [240, 260, 272],
    );
    expect(ranked.map(({ dearerBy }) => dearerBy.toFixed(1))).toEqual([
      "0.0",
      "8.3",
      "13.3",
    ]);
  });

  it("backs the notes on shrinking packs and waste", () => {
    const [, small] = rankProducts([
      { price: 20, size: 100, packs: 1 },
      { price: 20, size: 85, packs: 1 },
    ]);
    expect(small.dearerBy).toBeCloseTo(17.6, 1);
    expect(240 / (2 / 3)).toBeCloseTo(360, 8);
  });

  it("copes with no products", () => expect(rankProducts([])).toEqual([]));
});

describe("MEASURES", () => {
  it("agrees on sizes between pack units and price units", () => {
    for (const { units, per } of Object.values(MEASURES))
      for (const unit of units)
        for (const base of per)
          if (unit.value === base.value) expect(unit.size).toBe(base.size);
    expect(16 * MEASURES.weight.units[2].size).toBeCloseTo(
      MEASURES.weight.units[3].size,
      8,
    );
    expect(128 * MEASURES.volume.units[2].size).toBeCloseTo(
      MEASURES.volume.units[3].size,
      8,
    );
  });
});
