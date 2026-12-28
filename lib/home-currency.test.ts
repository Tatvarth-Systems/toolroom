import { describe, expect, it } from "vitest";

import { currencyFor } from "./home-currency";

describe("currencyFor", () => {
  it.each([
    ["America/New_York", ["en-US"], "USD"],
    ["America/Indiana/Knox", ["en-US"], "USD"],
    ["Europe/London", ["en-GB"], "GBP"],
    ["Europe/Berlin", ["en-US", "de"], "EUR"],
    ["Asia/Dubai", ["ar-AE"], "AED"],
    ["Australia/Perth", ["en-AU"], "AUD"],
    ["America/Toronto", ["en-US"], "CAD"],
  ])("reads the time zone %s", (zone, languages, expected) => {
    expect(currencyFor(zone, languages)).toBe(expected);
  });

  it("keeps rupees for India, also on a computer in US English", () => {
    expect(currencyFor("Asia/Kolkata", ["en-US"])).toBe("INR");
    expect(currencyFor("Asia/Calcutta", ["en-GB"])).toBe("INR");
  });

  it("falls back to the language's region, then to rupees", () => {
    expect(currencyFor("UTC", ["en", "en-GB"])).toBe("GBP");
    expect(currencyFor("Asia/Tokyo", ["zh-Hant-SG"])).toBe("SGD");
    expect(currencyFor("Asia/Tokyo", ["ja-JP", "ja"])).toBe("INR");
    expect(currencyFor(undefined, [])).toBe("INR");
  });
});
