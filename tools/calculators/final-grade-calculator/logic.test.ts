import { describe, expect, it } from "vitest";

import { marksNeeded, scoreNeeded } from "./logic";

const PAPER = { scored: 21, scoredOf: 30, finalOf: 70, finalMinimum: 35 };

describe("marksNeeded", () => {
  // The table in the article.
  it.each([
    [40, 25],
    [50, 29],
    [60, 39],
    [70, 49],
    [80, 59],
    [90, 69],
  ])("for %d%% overall", (target, marks) =>
    expect(marksNeeded({ ...PAPER, target }).marks).toBe(marks),
  );

  it("says when the final's own pass mark decides", () => {
    expect(marksNeeded({ ...PAPER, target: 40 })).toMatchObject({
      forTarget: 19,
      heldByMinimum: true,
    });
    expect(marksNeeded({ ...PAPER, target: 60 }).heldByMinimum).toBe(false);
    expect(marksNeeded({ ...PAPER, target: 60 }).percentOfFinal).toBeCloseTo(
      55.7,
      1,
    );
  });

  it("rounds up, but not because of float noise", () => {
    expect(marksNeeded({ ...PAPER, scored: 20.5, target: 60 }).marks).toBe(40);
    expect(
      marksNeeded({
        scored: 0,
        scoredOf: 10,
        finalOf: 100,
        target: 70,
        finalMinimum: 0,
      }).marks,
    ).toBe(77);
  });

  it("knows when a target is safe or out of reach", () => {
    expect(
      marksNeeded({ ...PAPER, scored: 30, target: 30, finalMinimum: 0 }).marks,
    ).toBe(0);
    expect(marksNeeded({ ...PAPER, target: 95 }).possible).toBe(false);
  });
});

describe("scoreNeeded", () => {
  it("matches the weighted example", () => {
    expect(scoreNeeded(78, 40, 80)).toBeCloseTo(83, 8);
    expect(scoreNeeded(78, 40, 90)).toBeGreaterThan(100);
    expect(scoreNeeded(78, 40, 86.8)).toBeCloseTo(100, 8);
  });
});
