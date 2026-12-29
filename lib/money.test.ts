import { describe, expect, it } from "vitest";

import {
  formatMoney,
  formatNumber,
  formatPercent,
  parseAmount,
  readNumber,
  roundTo,
} from "./money";

describe("roundTo", () => {
  it.each([
    [1.005, 2, 1.01],
    [2.675, 2, 2.68],
    [-1.005, 2, -1.01],
    [1.004, 2, 1],
    [0.1 + 0.2, 2, 0.3],
    [1234.5, 0, 1235],
    [-0.001, 2, 0],
    [98765432109.125, 2, 98765432109.13],
  ])("rounds %d to %i decimals", (value, decimals, expected) => {
    expect(roundTo(value, decimals)).toBe(expected);
  });

  it("never returns negative zero", () => {
    expect(Object.is(roundTo(-0.0001), 0)).toBe(true);
  });
});

describe("formatting", () => {
  it("groups rupees in lakh and crore", () => {
    expect(formatMoney(12345678)).toBe("₹1,23,45,678");
    expect(formatMoney(1200.5)).toBe("₹1,200.50");
    expect(formatMoney(1200, "INR", { fixed: true })).toBe("₹1,200.00");
  });

  it("uses each currency's own grouping and decimals", () => {
    expect(formatMoney(1234567.5, "GBP")).toBe("£1,234,567.50");
    expect(formatMoney(1234.6, "JPY")).toBe("¥1,235");
    expect(formatMoney(1234.5, "EUR")).toBe("€1,234.50");
    expect(formatMoney(1200, "AED")).toBe("AED\u00a01,200");
    expect(formatMoney(1200, "ZAR")).toMatch(/^R\s?1,200$/);
  });

  it("formats numbers and percentages", () => {
    expect(formatNumber(1234567.891)).toBe("12,34,567.89");
    expect(formatPercent(33.33333)).toBe("33.33%");
    expect(formatPercent(25)).toBe("25%");
  });
});

describe("parseAmount", () => {
  it.each([
    ["1,20,000", 120000],
    ["₹ 1,200.50", 1200.5],
    ["Rs. 500", 500],
    ["18%", 18],
    [".5", 0.5],
    ["-20", -20],
    ["−20", -20],
    ["5.", 5],
    ["12,50", 12.5],
    ["1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    ["1,234", 1234],
    ["1’234.50", 1234.5],
    ["AED 1,200", 1200],
    ["R 1,200", 1200],
  ])("reads %j", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it.each(["", "  ", "abc", "1.2.3", "12abc", "1e5", "-", "."])(
    "rejects %j",
    (text) => {
      expect(parseAmount(text)).toBeUndefined();
    },
  );
});

describe("readNumber", () => {
  it("treats blank as not filled in, not as an error", () => {
    expect(readNumber(" ")).toEqual({});
  });

  it("explains what is wrong", () => {
    expect(readNumber("abc").error).toBe("Enter a number");
    expect(readNumber("-1").error).toBe("Can't be negative");
    expect(readNumber("0", { exclusiveMin: true }).error).toBe(
      "Must be more than 0",
    );
    expect(readNumber("100", { max: 100, exclusiveMax: true }).error).toBe(
      "Must be less than 100",
    );
    expect(readNumber("101", { max: 100 }).error).toBe("Must be 100 or less");
    expect(readNumber("1.5", { integer: true }).error).toBe(
      "Enter a whole number",
    );
  });

  it("groups the digits of a limit the Indian way unless told otherwise", () => {
    const rules = { max: 400_000 };
    expect(readNumber("500000", rules).error).toBe("Must be 4,00,000 or less");
    expect(readNumber("500000", { ...rules, locale: "en-US" }).error).toBe(
      "Must be 400,000 or less",
    );
  });

  it("returns usable values", () => {
    expect(readNumber("1,000")).toEqual({ value: 1000 });
    expect(readNumber("-5", { min: -10 })).toEqual({ value: -5 });
  });
});
