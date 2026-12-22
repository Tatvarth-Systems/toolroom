import { describe, expect, it } from "vitest";

import {
  describeDigits,
  fitsWidth,
  flipBit,
  formatNumber,
  parseNumber,
  readBits,
  smallestWidth,
  toBits,
} from "./logic";

/** Parses input that must be valid. */
const parse = (text: string, base = 10) => {
  const result = parseNumber(text, base);
  return result.ok ? result.value.value : result.error;
};

describe("parseNumber", () => {
  it("reads bases, prefixes, separators and signs", () => {
    expect(parse("255")).toBe(BigInt(255));
    expect(parse("ff", 16)).toBe(BigInt(255));
    expect(parse("0xFF")).toBe(BigInt(255));
    expect(parse("0b1111_1111")).toBe(BigInt(255));
    expect(parse("-0o17")).toBe(BigInt(-15));
    expect(parse("1,25,000")).toBe(BigInt(125000));
    expect(parse("zz", 36)).toBe(BigInt(1295));
  });

  it("treats 0b1 as hex digits when the base is 16", () => {
    expect(parse("0b1", 16)).toBe(BigInt(0xb1));
    expect(parse("0x1f", 16)).toBe(BigInt(31));
  });

  it("keeps numbers larger than JavaScript's safe limit exact", () => {
    expect(parse("ffffffffffffffff", 16)).toBe(BigInt("18446744073709551615"));
  });

  it("explains what is wrong", () => {
    expect(parse("12", 2)).toContain('"2" isn\'t a base 2 digit');
    expect(parse("1.5")).toContain("whole numbers");
    expect(parse("-")).toBe("Enter a number.");
    expect(parse("1".repeat(2001))).toContain("2000");
  });
});

it("formats and groups, matching the table on the page", () => {
  const value = BigInt(1000);
  expect(formatNumber(value, 2, true)).toBe("11 1110 1000");
  expect(formatNumber(value, 8, false)).toBe("1750");
  expect(formatNumber(value, 16, false)).toBe("3E8");
  expect(formatNumber(BigInt(-1234567), 10, true)).toBe("-1,234,567");
  expect(formatNumber(BigInt(255), 2, true)).toBe("1111 1111");
});

describe("two's complement", () => {
  it("stores negatives the way processors do", () => {
    expect(toBits(BigInt(-1), 8)).toBe("11111111");
    expect(toBits(BigInt(-42), 8)).toBe("11010110");
    expect(readBits("11010110")).toEqual({
      unsigned: BigInt(214),
      signed: BigInt(-42),
    });
    expect(readBits("01111111").signed).toBe(BigInt(127));
  });

  it("knows what fits", () => {
    expect(fitsWidth(BigInt(-128), 8)).toBe(true);
    expect(fitsWidth(BigInt(-129), 8)).toBe(false);
    expect(fitsWidth(BigInt(255), 8)).toBe(true);
    expect(smallestWidth(BigInt(256))).toBe(16);
    expect(smallestWidth(BigInt(2) ** BigInt(70))).toBe(64);
  });

  it("flips single bits", () => {
    expect(flipBit("0000", 3)).toBe("0001");
    expect(flipBit("1000", 0)).toBe("0000");
  });
});

it("describes digits", () => {
  expect(describeDigits(8)).toBe("0–7");
  expect(describeDigits(11)).toBe("0–9 and A");
  expect(describeDigits(16)).toBe("0–9 and A–F");
});
