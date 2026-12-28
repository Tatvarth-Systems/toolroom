import { describe, expect, it } from "vitest";

import { exampleFor } from "../_billing/draft";
import { undrawable } from "../_documents/characters";
import { config as invoice } from "../invoice-generator/config";
import { invoiceToCustoms } from "./convert";
import { blankCustoms, EXAMPLE, parseCustoms } from "./draft";
import { kind } from "./kind";
import {
  computeCustoms,
  findCustomsProblems,
  isHsCode,
  isVague,
} from "./logic";

describe("commercial invoice", () => {
  it("adds up as the copy says", () => {
    expect(computeCustoms(EXAMPLE)).toMatchObject({
      goods: 966,
      total: 1096,
      netWeight: 49,
    });
  });

  it("has an example with nothing to fix, drawable in the PDF font", () => {
    expect(findCustomsProblems(EXAMPLE)).toEqual([]);
    expect(undrawable(kind.view(EXAMPLE))).toEqual([]);
  });

  it("knows vague descriptions from clear ones", () => {
    expect(["Gift", "spare parts", " Samples "].every(isVague)).toBe(true);
    expect(isVague("Wooden toy train")).toBe(false);
  });

  it("checks the length of an HS code", () => {
    expect(isHsCode("6912.00")).toBe(true);
    expect(isHsCode("6302 91 00 00")).toBe(true);
    expect(isHsCode("6912")).toBe(false);
    expect(isHsCode("691200123")).toBe(false);
  });

  it("asks for a real value, origin and sane weights", () => {
    const problems = findCustomsProblems({
      ...EXAMPLE,
      grossWeight: "10",
      lines: [{ ...EXAMPLE.lines[0], value: "0", origin: "" }],
    }).join();
    expect(problems).toMatch(/real value/);
    expect(problems).toMatch(/was made/);
    expect(problems).toMatch(/more than the gross weight/);
  });

  it("shows terms with their place, and hides empty charges", () => {
    const view = kind.view(EXAMPLE);
    expect(view.facts).toContainEqual({
      label: "Terms",
      value: "DAP Berlin (Incoterms 2020)",
    });
    const bare = kind.view({ ...EXAMPLE, freight: "", insurance: "" });
    expect(bare.totals).toHaveLength(1);
  });

  it("takes an invoice over, delivery address included", () => {
    const made = parseCustoms(
      invoiceToCustoms.convert(
        {
          ...exampleFor(invoice, "EUR", "2026-12-29"),
          shipTo: "Dock 4, Rotterdam",
        },
        "2026-12-30",
      ),
      "USD",
    )!;
    expect(made).toMatchObject({
      number: "INV-014",
      currency: "EUR",
      date: "2026-12-30",
    });
    expect(made.consignee.address).toBe("Dock 4, Rotterdam");
    expect(made.importer).toMatch(/^Harbour Lane Coffee\n/);
    expect(computeCustoms(made).goods).toBe(597);
  });

  it("mends damaged saved data", () => {
    expect(parseCustoms(null, "USD")).toBeUndefined();
    expect(
      parseCustoms({ reason: "Theft", incoterm: "ABC", lines: [{}] }, "GBP"),
    ).toMatchObject({ reason: "Sale", incoterm: "", weightUnit: "kg" });
    expect(blankCustoms("USD").weightUnit).toBe("lb");
  });
});
