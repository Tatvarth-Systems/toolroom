import { describe, expect, it } from "vitest";

import {
  add,
  asDecimal,
  asFraction,
  asMixed,
  divide,
  lcm,
  multiply,
  parseRational,
  subtract,
  type Rational,
} from "./rational";

/** Reads a fraction that is known to be valid. */
const read = (text: string): Rational => {
  const { value } = parseRational(text);
  if (!value) throw new Error(`Bad fraction ${text}`);
  return value;
};

describe("parseRational", () => {
  it.each([
    ["3/4", "3/4"],
    ["6/8", "3/4"],
    ["1 1/2", "3/2"],
    ["-1 1/2", "-3/2"],
    ["0.75", "3/4"],
    [".5", "1/2"],
    ["1,250", "1250"],
    ["−5", "-5"],
    ["0/7", "0"],
  ])("reads %s", (text, expected) =>
    expect(asFraction(read(text))).toBe(expected),
  );

  it("explains what it can't read", () => {
    expect(parseRational("  ")).toEqual({});
    expect(parseRational("1/0").error).toMatch(/can't be 0/);
    expect(parseRational("half").error).toMatch(/Type a number/);
    expect(parseRational(".").error).toBeTruthy();
    expect(parseRational("1/2/3").error).toBeTruthy();
    expect(parseRational("9".repeat(41)).error).toMatch(/40 digits/);
  });
});

describe("arithmetic", () => {
  it("stays exact", () => {
    expect(asFraction(add(read("1/2"), read("1/3")))).toBe("5/6");
    expect(asFraction(subtract(read("1/3"), read("1/2")))).toBe("-1/6");
    expect(asFraction(multiply(read("2/3"), read("3/4")))).toBe("1/2");
    expect(asFraction(divide(read("1/2"), read("-1/4")))).toBe("-2");
    expect(asFraction(add(read("0.1"), read("0.2")))).toBe("3/10");
    expect(lcm(BigInt(4), BigInt(6))).toBe(BigInt(12));
    expect(lcm(BigInt(0), BigInt(6))).toBe(BigInt(0));
  });
});

describe("writing", () => {
  it.each([
    ["3/2", "1 1/2", "1.5"],
    ["-7/3", "-2 1/3", "-2.(3)"],
    ["1/6", "1/6", "0.1(6)"],
    ["1/7", "1/7", "0.(142857)"],
    ["4/2", "2", "2"],
    ["-1/4", "-1/4", "-0.25"],
    ["1/97", "1/97", "0.010309278350515463917525…"],
  ])("%s", (text, mixed, decimal) => {
    expect(asMixed(read(text))).toBe(mixed);
    expect(asDecimal(read(text))).toBe(decimal);
  });
});
