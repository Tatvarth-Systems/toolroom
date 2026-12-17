import { describe, expect, it } from "vitest";

import { BLANK_DRAFT } from "./draft";
import { computeTotals, stateTaxName } from "./totals";
import type { DocumentDraft, DraftLine, Party } from "./types";

const PARTY = BLANK_DRAFT.seller;
const MH: Party = { ...PARTY, name: "Seller", gstin: "27AAAFK0000B1ZG" };
const KA: Party = { ...PARTY, name: "Buyer", gstin: "29AAAFM0000C1Z8" };

/** Makes a line with the given price and any other fields. */
const line = (rate: string, patch: Partial<DraftLine> = {}): DraftLine => ({
  ...BLANK_DRAFT.lines[0],
  rate,
  ...patch,
});

/** Makes a draft from Maharashtra with the given lines. */
const draft = (
  lines: DraftLine[],
  patch: Partial<DocumentDraft> = {},
): DocumentDraft => ({
  ...BLANK_DRAFT,
  seller: MH,
  buyer: { ...PARTY, state: "27" },
  lines,
  ...patch,
});

describe("computeTotals", () => {
  it("splits tax into equal halves within a state", () => {
    const totals = computeTotals(draft([line("1000", { quantity: "2" })]));
    expect(totals).toMatchObject({
      supply: "intra",
      taxable: 2000,
      cgst: 180,
      sgst: 180,
      igst: 0,
      total: 2360,
    });
  });

  it("charges IGST when the buyer's GSTIN is from another state", () => {
    const totals = computeTotals(draft([line("1000")], { buyer: KA }));
    expect(totals).toMatchObject({ supply: "inter", igst: 180, cgst: 0 });
  });

  it("lets the place of supply overrule the buyer's state", () => {
    const totals = computeTotals(
      draft([line("1000")], { buyer: KA, placeOfSupply: "27" }),
    );
    expect(totals.supply).toBe("intra");
  });

  it("takes the discount off before GST", () => {
    const totals = computeTotals(draft([line("1000", { discount: "10" })]));
    expect(totals).toMatchObject({ taxable: 900, tax: 162, total: 1062 });
  });

  it("takes GST out of prices that include it", () => {
    const totals = computeTotals(
      draft([line("1180")], { pricesIncludeGst: true }),
    );
    expect(totals).toMatchObject({ taxable: 1000, tax: 180, total: 1180 });
    expect(totals.lines[0].unitRate).toBeCloseTo(1000);
  });

  it("rounds rupees but never other currencies", () => {
    const lines = [line("99.99", { gstRate: "0" })];
    expect(computeTotals(draft(lines))).toMatchObject({
      total: 100,
      roundOff: 0.01,
    });
    expect(computeTotals(draft(lines, { currency: "USD" }))).toMatchObject({
      total: 99.99,
      roundOff: 0,
    });
  });

  it("keeps reverse-charge tax out of what the buyer pays the seller", () => {
    const totals = computeTotals(
      draft([line("1000")], { reverseCharge: true }),
    );
    expect(totals).toMatchObject({ tax: 180, total: 1000 });
  });

  it.each(["supply", "none", "export"] as const)(
    "charges no GST on %s documents",
    (mode) => {
      expect(computeTotals(draft([line("1000")], { mode }))).toMatchObject({
        hasGst: false,
        tax: 0,
        total: 1000,
      });
    },
  );

  it("charges IGST on exports with tax paid", () => {
    const totals = computeTotals(
      draft([line("1000")], { mode: "export", exportWithTax: true }),
    );
    expect(totals).toMatchObject({ igst: 180, total: 1180 });
  });

  it("groups tax by code and rate, and the groups add up", () => {
    const totals = computeTotals(
      draft([
        line("333.33", { code: "4819", gstRate: "5" }),
        line("111.11", { code: "4819", gstRate: "5" }),
        line("77.77", { code: "4819", gstRate: "18" }),
      ]),
    );
    expect(totals.groups).toHaveLength(2);
    const tax = totals.groups.reduce((sum, group) => sum + group.tax, 0);
    expect(tax).toBeCloseTo(totals.tax, 10);
    expect(totals.cgst).toBe(totals.sgst);
  });

  it("subtracts what was received", () => {
    const totals = computeTotals(draft([line("1000")], { received: "500" }));
    expect(totals.balance).toBe(680);
  });

  it("treats blank or broken numbers as zero, not NaN", () => {
    const totals = computeTotals(
      draft([line(""), line("abc"), line("10", { quantity: "x" })]),
    );
    expect(totals.total).toBe(0);
  });
});

describe("stateTaxName", () => {
  it("names UTGST only where it applies", () => {
    expect(stateTaxName("04")).toBe("UTGST");
    expect(stateTaxName("07")).toBe("SGST");
    expect(stateTaxName("27")).toBe("SGST");
  });
});
