import { describe, expect, it } from "vitest";

import {
  amountInHindiWords,
  amountInWords,
  MAX_AMOUNT_IN_WORDS,
  numberToHindiWords,
  numberToWords,
} from "./amount-in-words";

describe("numberToWords", () => {
  it.each([
    [0, "Zero"],
    [13, "Thirteen"],
    [40, "Forty"],
    [105, "One Hundred Five"],
    [1000, "One Thousand"],
    [99999, "Ninety Nine Thousand Nine Hundred Ninety Nine"],
    [100000, "One Lakh"],
    [
      12345678,
      "One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight",
    ],
    [10_000_000_000, "One Thousand Crore"],
    [1_000_000_000_000, "One Lakh Crore"],
  ])("spells %d in the Indian system", (value, words) => {
    expect(numberToWords(value)).toBe(words);
  });

  it("spells millions and billions for other currencies", () => {
    expect(numberToWords(1234567, "western")).toBe(
      "One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven",
    );
  });
});

describe("numberToHindiWords", () => {
  it("has a separate word for every number to 99", () => {
    const words = Array.from({ length: 100 }, (_, index) =>
      numberToHindiWords(index),
    );
    expect(new Set(words).size).toBe(100);
    expect(words.every(Boolean)).toBe(true);
  });

  it("uses lakh and crore", () => {
    expect(numberToHindiWords(12345678)).toBe(
      "एक करोड़ तेईस लाख पैंतालीस हज़ार छह सौ अठहत्तर",
    );
  });
});

describe("amountInWords", () => {
  it.each([
    [120000.5, "Rupees One Lakh Twenty Thousand and Fifty Paise Only"],
    [1, "Rupee One Only"],
    [0, "Rupees Zero Only"],
    [0.01, "One Paisa Only"],
    [0.75, "Seventy Five Paise Only"],
    [1.005, "Rupee One and One Paisa Only"],
    [99.999, "Rupees One Hundred Only"],
  ])("writes ₹%d as it goes on a bill", (amount, words) => {
    expect(amountInWords(amount)).toBe(words);
  });

  it("writes other currencies in millions", () => {
    expect(amountInWords(1500000.25, "USD")).toBe(
      "US Dollars One Million Five Hundred Thousand and Twenty Five Cents Only",
    );
  });

  it("refuses what it can't spell", () => {
    expect(amountInWords(-1)).toBeUndefined();
    expect(amountInWords(MAX_AMOUNT_IN_WORDS + 1)).toBeUndefined();
    expect(amountInWords(Number.NaN)).toBeUndefined();
    expect(amountInWords(10, "XYZ")).toBeUndefined();
  });
});

describe("amountInHindiWords", () => {
  it("writes rupees and paise", () => {
    expect(amountInHindiWords(120000.5)).toBe(
      "एक लाख बीस हज़ार रुपये और पचास पैसे मात्र",
    );
    expect(amountInHindiWords(1)).toBe("एक रुपया मात्र");
    expect(amountInHindiWords(0.5)).toBe("पचास पैसे मात्र");
  });
});
