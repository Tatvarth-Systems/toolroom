import { describe, expect, it } from "vitest";

import { drawNumbers, drawProblem, rangeSize, repeatChance } from "./logic";

describe("drawNumbers", () => {
  it("stays inside the range, both ends included", () => {
    const drawn = drawNumbers({ from: 6, to: 1, count: 1000, unique: false });
    expect([...new Set(drawn)].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(drawNumbers({ from: -3, to: -3, count: 2, unique: false })).toEqual([
      -3, -3,
    ]);
  });

  it("never repeats when asked not to", () => {
    for (const to of [50, 60, 1_000_000_000]) {
      const drawn = drawNumbers({ from: 1, to, count: 50, unique: true });
      expect(new Set(drawn).size).toBe(50);
      expect(Math.min(...drawn)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...drawn)).toBeLessThanOrEqual(to);
    }
  });

  it("gives each number a fair share", () => {
    const tally = Array<number>(10).fill(0);
    for (let round = 0; round < 60; round++)
      for (const value of drawNumbers({
        from: 0,
        to: 9,
        count: 1000,
        unique: false,
      }))
        tally[value]++;
    // 6,000 expected each; 8 standard deviations either way, so this can't fail by luck.
    for (const seen of tally) expect(Math.abs(seen - 6000)).toBeLessThan(590);
  });
});

describe("drawProblem", () => {
  it("spots a draw larger than the range", () => {
    const draw = { from: 1, to: 10, count: 11, unique: true };
    expect(drawProblem(draw)).toContain("only 10 different numbers");
    expect(drawProblem({ ...draw, unique: false })).toBeUndefined();
    expect(drawProblem({ ...draw, count: 10 })).toBeUndefined();
  });
});

describe("the figures in the article", () => {
  it("match", () => {
    expect(rangeSize(1, 100)).toBe(100);
    expect(rangeSize(0, 100)).toBe(101);
    expect(Math.round(repeatChance(100, 5) * 100)).toBe(10);
    expect(Math.round(repeatChance(100, 10) * 100)).toBe(37);
    expect(Math.round(repeatChance(100, 20) * 100)).toBe(87);
    expect(Math.round(repeatChance(365, 23) * 100)).toBe(51);
    expect(repeatChance(5, 6)).toBe(1);
  });
});
