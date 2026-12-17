import { describe, expect, it } from "vitest";

import { calculateSalesTax, combinedRate } from "@/lib/sales-tax";

import { content } from "./content";
import { PROVINCES, taxesIn } from "./logic";

/** Finds a province that is known to be listed. */
const province = (code: string) =>
  PROVINCES.find((entry) => entry.code === code)!;

describe("PROVINCES", () => {
  it("covers all ten provinces and three territories", () => {
    expect(PROVINCES).toHaveLength(13);
    expect(new Set(PROVINCES.map((entry) => entry.code)).size).toBe(13);
  });

  it("gives the combined rates shown in the page's table", () => {
    const table = content.sections.find((section) => section.table)!.table!;
    const shown = Object.fromEntries(
      table.rows.map((row) => [row[0], row.at(-1)]),
    );
    expect(shown).toEqual(
      Object.fromEntries(
        PROVINCES.map((entry) => [
          entry.name,
          `${combinedRate(taxesIn(entry))}%`,
        ]),
      ),
    );
  });
});

describe("tax on a sale", () => {
  it("works out the examples on the page", () => {
    const ontario = taxesIn(province("ON"));
    expect(
      calculateSalesTax({ mode: "add", amount: 200, parts: ontario }),
    ).toMatchObject({ tax: 26, total: 226 });
    expect(
      calculateSalesTax({ mode: "remove", amount: 226, parts: ontario }),
    ).toMatchObject({ net: 200, tax: 26 });
    expect(
      calculateSalesTax({
        mode: "add",
        amount: 200,
        parts: taxesIn(province("QC")),
      }),
    ).toMatchObject({ tax: 29.95, total: 229.95 });
  });

  it("can leave out the provincial tax", () => {
    expect(combinedRate(taxesIn(province("BC"), false))).toBe(5);
    expect(combinedRate(taxesIn(province("ON"), false))).toBe(13);
  });
});
