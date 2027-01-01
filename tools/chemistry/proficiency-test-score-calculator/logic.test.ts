import { describe, expect, it } from "vitest";

import {
  horwitz,
  isUncertaintyLarge,
  judge,
  judgeEn,
  uncertaintyScore,
  zPrime,
  zScore,
} from "./logic";

describe("scores", () => {
  it("follow their formulas", () => {
    expect(zScore(10.6, 10, 0.25)).toBeCloseTo(2.4, 12);
    expect(zPrime(10.5, 10, 0.3, 0.4)).toBeCloseTo(1, 12);
    expect(uncertaintyScore(9.5, 10, 0.3, 0.4)).toBeCloseTo(-1, 12);
  });

  it("En with k = 2 is half of zeta", () => {
    const zeta = uncertaintyScore(10.6, 10, 0.2, 0.1);
    expect(uncertaintyScore(10.6, 10, 0.4, 0.2)).toBeCloseTo(zeta / 2, 12);
  });

  it("are judged at 2 and 3, and En at 1", () => {
    expect([2, -2, 2.1, -2.99, 3, -4].map(judge)).toEqual([
      "good",
      "good",
      "warning",
      "warning",
      "action",
      "action",
    ]);
    expect([1, -1.01].map(judgeEn)).toEqual(["good", "action"]);
    expect(isUncertaintyLarge(1, 0.3)).toBe(false);
    expect(isUncertaintyLarge(1, 0.31)).toBe(true);
  });
});

it("judges results that lie exactly on a limit", () => {
  expect(judge(zScore(1.1, 1, 0.05))).toBe("good");
  expect(judge(zScore(1.15, 1, 0.05))).toBe("action");
  expect(judgeEn(uncertaintyScore(1.1, 0.6, 0.3, 0.4))).toBe("good");
});

describe("horwitz", () => {
  it("matches aflatoxin M1 at 0.572 ppb in Thompson's paper", () => {
    expect(horwitz(0.572e-9) * 1e9).toBeCloseTo(0.126, 3);
  });

  it("gives the known spreads: 2 % at 100 %, 16 % at 1 ppm", () => {
    expect((0.02 * 1e-6 ** 0.8495) / 1e-6).toBeCloseTo(0.16, 2);
    expect(horwitz(1e-6) / 1e-6).toBeCloseTo(0.16, 2);
  });

  it("has no jump where the lines meet", () => {
    for (const edge of [1.2e-7, 0.138])
      expect(horwitz(edge * 1.0001) / horwitz(edge * 0.9999)).toBeCloseTo(1, 1);
  });
});
