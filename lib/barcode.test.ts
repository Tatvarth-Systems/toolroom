import { describe, expect, it } from "vitest";

import { encodeBarcode, gtinCheckDigit, MAX_CODE128 } from "./barcode";

/** Draws a barcode as 1s and 0s, without its margins. */
const modulesOf = (
  text: string,
  format: Parameters<typeof encodeBarcode>[1],
): string => {
  const { barcode } = encodeBarcode(text, format);
  const row = Array.from({ length: barcode!.modules }, () => "0");
  for (const { x, width } of barcode!.bars) row.fill("1", x, x + width);
  return row.join("").replace(/^0+|0+$/g, "");
};

describe("EAN-13 and UPC-A", () => {
  it("works out published check digits", () => {
    expect(gtinCheckDigit("400638133393")).toBe(1);
    expect(gtinCheckDigit("978030640615")).toBe(7);
    expect(gtinCheckDigit("03600029145")).toBe(2);
    expect(gtinCheckDigit("629104150021")).toBe(3);
  });

  it("adds a missing check digit and accepts a right one", () => {
    expect(encodeBarcode("400638133393", "ean13").barcode?.text).toBe(
      "4006381333931",
    );
    expect(encodeBarcode("4 006381 333931", "ean13").barcode?.text).toBe(
      "4006381333931",
    );
    expect(encodeBarcode("03600029145", "upca").barcode?.text).toBe(
      "036000291452",
    );
  });

  it("explains a wrong digit, a wrong length and letters", () => {
    expect(encodeBarcode("4006381333932", "ean13").problem).toMatch(
      /should be 1, not 2/,
    );
    expect(encodeBarcode("12345", "ean13").problem).toMatch(/This has 5/);
    expect(encodeBarcode("03600029145A", "upca").problem).toMatch(
      /only digits/,
    );
    expect(encodeBarcode(" ", "ean13").problem).toMatch(/no code/);
  });

  it("draws 95 modules with the standard margins", () => {
    expect(modulesOf("4006381333931", "ean13")).toBe(
      "10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101",
    );
    expect(encodeBarcode("4006381333931", "ean13").barcode?.modules).toBe(113);
    expect(encodeBarcode("036000291452", "upca").barcode?.modules).toBe(113);
    expect(modulesOf("036000291452", "upca")).toBe(
      modulesOf("0036000291452", "ean13"),
    );
  });
});

describe("Code 128", () => {
  /** Counts the symbols between the start and the stop, with the check symbol. */
  const symbols = (text: string): number =>
    (modulesOf(text, "code128").length - 13) / 11 - 1;

  it("packs digits in pairs where that is shorter", () => {
    expect(symbols("12345678")).toBe(5);
    expect(symbols("ABCD")).toBe(5);
    // Switching sets costs a symbol, so two digits among letters stay as they are.
    expect(symbols("AB12CD")).toBe(7);
    expect(symbols("AB123456")).toBe(7);
    expect(symbols("12345")).toBe(5);
  });

  it("refuses what it can't hold", () => {
    expect(encodeBarcode("चाय", "code128").problem).toMatch(/can't hold/);
    expect(
      encodeBarcode("A".repeat(MAX_CODE128 + 1), "code128").problem,
    ).toMatch(/49 characters/);
  });
});
