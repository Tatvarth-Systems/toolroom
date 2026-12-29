import { afterEach, describe, expect, it } from "vitest";

import { groupingFor } from "./home-currency";
import {
  formatMoney,
  formatNumber,
  numberLocale,
  readNumber,
  setNumberLocale,
} from "./money";

afterEach(() => setNumberLocale("en-IN"));

describe("digit grouping", () => {
  it("is Indian until set, as on the server", () => {
    expect(numberLocale()).toBe("en-IN");
    expect(formatNumber(1_000_000)).toBe("10,00,000");
  });

  it("follows the visitor's home for numbers and limits", () => {
    setNumberLocale(groupingFor("GBP"));
    expect(formatNumber(1_000_000)).toBe("1,000,000");
    expect(readNumber("2000000", { max: 1_000_000 }).error).toBe(
      "Must be 1,000,000 or less",
    );
  });

  it("leaves rupee amounts in lakhs and a set locale alone", () => {
    setNumberLocale(groupingFor("USD"));
    expect(formatMoney(1_000_000)).toBe("₹10,00,000");
    expect(formatNumber(1_000_000, 2, "en-IN")).toBe("10,00,000");
  });

  it("stays Indian for visitors in India", () =>
    expect(groupingFor("INR")).toBe("en-IN"));
});
