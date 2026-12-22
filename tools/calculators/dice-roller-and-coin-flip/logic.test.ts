import { describe, expect, it } from "vitest";

import { chanceOfTotal, DICE, flipCoins, PIPS, rollDice } from "./logic";

describe("rollDice", () => {
  it("shows every face and nothing else", () => {
    for (const faces of DICE) {
      const seen = new Set(rollDice(faces * 60, faces));
      expect(seen.size).toBe(faces);
      expect(Math.min(...seen)).toBe(1);
      expect(Math.max(...seen)).toBe(faces);
    }
  });

  it("draws as many pips as the face says", () => {
    for (const [face, cells] of Object.entries(PIPS))
      expect(new Set(cells).size).toBe(Number(face));
  });
});

describe("flipCoins", () => {
  it("is even over many flips", () => {
    const heads = flipCoins(40_000).filter(Boolean).length;
    // The standard deviation is 100, so this can't fail by luck.
    expect(Math.abs(heads - 20_000)).toBeLessThan(800);
  });
});

describe("chanceOfTotal", () => {
  it("matches the table in the article", () => {
    const outOf36 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((total) =>
      Math.round(chanceOfTotal(2, 6, total) * 36),
    );
    expect(outOf36).toEqual([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
    expect((chanceOfTotal(2, 6, 7) * 100).toFixed(1)).toBe("16.7");
    expect(chanceOfTotal(2, 6, 13)).toBe(0);
  });

  it("matches the runs and sixes in the article", () => {
    expect(1 / 0.5 ** 5).toBe(32);
    expect(((5 / 6) ** 10 * 100).toFixed(0)).toBe("16");
  });
});
