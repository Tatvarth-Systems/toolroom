import { describe, expect, it } from "vitest";

import { parseRational, type Rational } from "../_kit/rational";
import {
  parseRatio,
  shareAmount,
  showRational,
  simplifyRatio,
  solveProportion,
} from "./logic";

/** Reads a ratio that is known to be valid. */
const terms = (text: string): Rational[] => {
  const { terms: read } = parseRatio(text);
  if (!read) throw new Error(`Bad ratio ${text}`);
  return read;
};

describe("ratios", () => {
  it.each([
    ["12:18", "2:3"],
    ["50 : 200", "1:4"],
    ["1.5 : 2 : 0.5", "3:4:1"],
    ["1/2 : 1/3", "3:2"],
    ["2 to 4", "1:2"],
    ["2:3", "2:3"],
  ])("simplifies %s", (text, expected) =>
    expect(simplifyRatio(terms(text)).whole.join(":")).toBe(expected),
  );

  it("shares an amount", () => {
    expect(shareAmount(12000, terms("3:4:1")).map(({ part }) => part)).toEqual([
      4500, 6000, 1500,
    ]);
    expect(shareAmount(1000, terms("2:3")).map(({ part }) => part)).toEqual([
      400, 600,
    ]);
    expect(shareAmount(1, terms("3:4"))[0].percent).toBeCloseTo(42.857, 3);
  });

  it("explains bad ratios", () => {
    expect(parseRatio("")).toEqual({});
    expect(parseRatio("5").error).toMatch(/colon/);
    expect(parseRatio("5:").error).toMatch(/missing/);
    expect(parseRatio("5:0").error).toMatch(/more than 0/);
    expect(parseRatio("5:-1").error).toMatch(/more than 0/);
    expect(parseRatio("1:2:3:4:5:6:7:8:9:10:11").error).toMatch(/10 numbers/);
  });
});

describe("solveProportion", () => {
  /** Solves with values given as text; blanks are the unknowns. */
  const solve = (a: string, b: string, c: string, d: string) =>
    solveProportion({
      a: parseRational(a).value,
      b: parseRational(b).value,
      c: parseRational(c).value,
      d: parseRational(d).value,
    });

  it.each([
    ["", "3", "10", "15", "2"],
    ["2", "", "10", "15", "3"],
    ["2", "3", "", "15", "10"],
    ["2", "3", "10", "", "15"],
    ["3", "1", "1", "", "1/3 (about 0.3333)"],
  ])("%s : %s = %s : %s", (a, b, c, d, expected) => {
    const { value } = solve(a, b, c, d);
    expect(value && showRational(value)).toBe(expected);
  });

  it("waits for exactly one blank and refuses zero", () => {
    expect(solve("1", "2", "3", "4")).toEqual({});
    expect(solve("1", "", "", "4")).toEqual({});
    expect(solve("0", "2", "3", "").error).toBeTruthy();
  });
});
