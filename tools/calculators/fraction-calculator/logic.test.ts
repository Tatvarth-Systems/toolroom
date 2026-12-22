import { describe, expect, it } from "vitest";

import {
  asDecimal,
  asFraction,
  asMixed,
  parseRational,
  type Rational,
} from "../_kit/rational";
import {
  calculateFractions,
  compareFractions,
  simplifySteps,
  type Operation,
} from "./logic";

/** Reads a fraction that is known to be valid. */
const read = (text: string): Rational => {
  const { value } = parseRational(text);
  if (!value) throw new Error(`Bad fraction ${text}`);
  return value;
};

describe("calculateFractions", () => {
  it.each<[string, Operation, string, string]>([
    ["1 1/2", "add", "2/3", "2 1/6"],
    ["1/2", "add", "2/3", "1 1/6"],
    ["1/2", "add", "1/3", "5/6"],
    ["1/3", "subtract", "1/2", "-1/6"],
    ["1/2", "multiply", "3/4", "3/8"],
    ["3/4", "divide", "2/5", "1 7/8"],
    ["1/2", "divide", "-1/4", "-2"],
    ["0.1", "add", "0.2", "3/10"],
  ])("%s %s %s is %s", (a, operation, b, expected) => {
    const { value, steps } = calculateFractions(read(a), operation, read(b));
    expect(value && asMixed(value)).toBe(expected);
    expect(steps.at(-1)?.result).toBe(expected);
    expect(new Set(steps.map((step) => step.label)).size).toBe(steps.length);
  });

  it("refuses to divide by zero", () => {
    expect(
      calculateFractions(read("1/2"), "divide", read("0")).error,
    ).toBeTruthy();
  });

  it("handles sums that come to zero", () => {
    const { value } = calculateFractions(read("1/2"), "subtract", read("1/2"));
    expect(value && asFraction(value)).toBe("0");
  });
});

describe("helpers", () => {
  it("simplifies, compares and matches the table in the article", () => {
    expect(simplifySteps(BigInt(18), BigInt(24))[0].result).toBe("3/4");
    expect(simplifySteps(BigInt(3), BigInt(4))).toEqual([]);
    expect(compareFractions(read("3/5"), read("5/8"))).toBe("5/8 is larger");
    expect(compareFractions(read("1/2"), read("2/4"))).toBe("They are equal");
    expect(asFraction(read("0.375"))).toBe("3/8");
    expect(["1/6", "2/3", "7/8"].map((text) => asDecimal(read(text)))).toEqual([
      "0.1(6)",
      "0.(6)",
      "0.875",
    ]);
  });
});
