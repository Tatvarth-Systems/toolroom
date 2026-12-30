import { describe, expect, it } from "vitest";

import { splitByOrder, splitEqually } from "./logic";

describe("splitEqually", () => {
  it("tips on the bill before tax", () => {
    expect(splitEqually(2415, 115, 10, 4)).toEqual({
      tip: 230,
      total: 2645,
      shares: [661.25, 661.25, 661.25, 661.25],
      extra: 0,
    });
  });

  it("shares every paisa", () => {
    expect(splitEqually(100, 0, 0, 3).shares).toEqual([33.34, 33.33, 33.33]);
  });

  it("rounds shares up when asked", () => {
    expect(splitEqually(2415, 0, 0, 4, 10)).toMatchObject({
      shares: [610, 610, 610, 610],
      extra: 25,
    });
    expect(splitEqually(1000, 0, 0, 4, 10)).toMatchObject({
      shares: [250, 250, 250, 250],
      extra: 0,
    });
  });

  it.each([
    [5, 262.5],
    [10, 275],
    [15, 287.5],
    [20, 300],
  ])("matches the tip table at %d%%", (tip, share) =>
    expect(splitEqually(1000, 0, tip, 4).shares[0]).toBe(share),
  );
});

describe("splitByOrder", () => {
  it("spreads the bill in proportion to the menu", () => {
    const answer = splitByOrder([650, 420, 330], 900, 2415, 0);
    expect(answer.subtotal).toBe(2300);
    expect(answer.factor).toBeCloseTo(1.05, 10);
    expect(answer.shares).toEqual([997.5, 756, 661.5]);
  });

  it("adds up after a discount and a tip", () => {
    const { shares, total } = splitByOrder([333, 217, 451], 100, 899.99, 7);
    expect(shares.reduce((sum, share) => sum + share, 0)).toBeCloseTo(total, 2);
  });

  it("copes with an empty order", () => {
    expect(splitByOrder([0, 0], 0, 100, 0)).toMatchObject({
      subtotal: 0,
      shares: [0, 0],
    });
  });
});

it("tips on the amount before tax when splitting by order too", () => {
  const answer = splitByOrder([650, 420, 330], 900, 2415, 10, 115);
  expect(answer.tip).toBe(230);
  expect(answer.shares.reduce((sum, share) => sum + share, 0)).toBeCloseTo(
    2645,
    2,
  );
});
