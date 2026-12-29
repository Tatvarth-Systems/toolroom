import { describe, expect, it } from "vitest";

import { calculateSalesTax } from "@/lib/sales-tax";

import { EU_COUNTRIES, euCountry } from "../_kit/eu";
import { keepRate, rateOptions } from "./logic";

describe("EU VAT rates", () => {
  it("cover all 27 countries once", () => {
    expect(new Set(EU_COUNTRIES.map(({ code }) => code)).size).toBe(27);
  });

  it("stay within EU law: at least 15% standard, and the others lower", () => {
    for (const { name, standard, reduced } of EU_COUNTRIES) {
      expect(standard, name).toBeGreaterThanOrEqual(15);
      const rates = [standard, ...reduced.map(({ rate }) => rate)];
      expect(rates, name).toEqual([...rates].sort((a, b) => b - a));
      expect(new Set(rates).size, name).toBe(rates.length);
    }
  });

  it("have the highest and lowest standard rates in Hungary and Luxembourg", () => {
    const sorted = [...EU_COUNTRIES].sort((a, b) => a.standard - b.standard);
    expect(sorted[0].name).toBe("Luxembourg");
    expect(sorted.at(-1)?.name).toBe("Hungary");
  });
});

describe("keepRate", () => {
  const germany = euCountry("DE")!;

  it("keeps a rate only where it exists", () => {
    expect(keepRate(germany, "7")).toBe("7");
    expect(keepRate(germany, "0")).toBe("0");
    expect(keepRate(germany, "5.5")).toBe("19");
  });

  it("offers the standard rate first", () => {
    expect(rateOptions(germany)[0].value).toBe("19");
  });
});

describe("the sums in the text", () => {
  it("are right", () => {
    /** Works out VAT on or in a price. */
    const vat = (mode: "add" | "remove", amount: number, rate: number) =>
      calculateSalesTax({ mode, amount, parts: [{ label: "VAT", rate }] })!;
    expect(vat("add", 250, 19)).toMatchObject({ tax: 47.5, total: 297.5 });
    expect(vat("remove", 297.5, 19)).toMatchObject({ net: 250 });
    expect(vat("remove", 100, 25.5)).toMatchObject({ net: 79.68, tax: 20.32 });
  });
});
