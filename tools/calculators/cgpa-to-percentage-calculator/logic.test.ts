import { describe, expect, it } from "vitest";

import { RULES, toCgpa, toPercent } from "./logic";

const [cbse, ten, older, jntuh] = RULES;

describe("toPercent", () => {
  // The table in the article.
  it.each([
    [cbse, 66.5, 77.9],
    [ten, 70, 82],
    [older, 62.5, 74.5],
    [jntuh, 65, 77],
  ])("follows $label", (rule, seven, eight) => {
    expect(toPercent(7, rule)).toBeCloseTo(seven, 8);
    expect(toPercent(8.2, rule)).toBeCloseTo(eight, 8);
  });

  it("matches the other figures in the copy", () => {
    expect(toPercent(8, cbse)).toBe(76);
    expect(toPercent(7.5, cbse)).toBe(71.25);
    expect(toPercent(7.5, older)).toBe(67.5);
    expect(toPercent(8, { less: 0, times: 7.1, plus: 11 })).toBeCloseTo(
      67.8,
      8,
    );
  });

  it("doesn't go below zero", () => expect(toPercent(0.2, older)).toBe(0));
});

describe("toCgpa", () => {
  it("undoes every rule", () => {
    expect(toCgpa(75, cbse)).toBeCloseTo(7.89, 2);
    for (const rule of [...RULES, { less: 0, times: 7.1, plus: 11 }])
      expect(toCgpa(toPercent(6.4, rule), rule)).toBeCloseTo(6.4, 10);
  });
});
