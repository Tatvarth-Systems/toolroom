import { describe, expect, it } from "vitest";

import { config } from "../gst-invoice-generator/config";
import { fileName, undrawable } from "./characters";
import { findProblems } from "./checks";
import type { DocumentDraft } from "./types";
import { buildView, copyLabels } from "./view";

/** Builds the example invoice with some fields changed. */
const view = (patch: Partial<DocumentDraft> = {}) =>
  buildView(config, { ...config.example, ...patch });

/** Reads a fact or total by its label. */
const find = (
  rows: readonly { label: string; value: string }[],
  label: string,
) => rows.find((row) => row.label === label)?.value;

describe("buildView", () => {
  it("shows the example invoice in full", () => {
    const { title, facts, totals, words, upi, seller } = view();
    expect(title).toBe("Tax Invoice");
    expect(find(facts, "Place of supply")).toBe("Maharashtra (27)");
    expect(find(facts, "Reverse charge")).toBe("No");
    expect(seller.lines).toContain("PAN: AAAFK0000B");
    expect(find(totals, "Taxable value")).toBe("₹13,300.00");
    expect(find(totals, "CGST")).toBe("₹595.75");
    expect(find(totals, "SGST")).toBe("₹595.75");
    expect(find(totals, "Round off")).toBe("₹0.50");
    expect(find(totals, "Total")).toBe("₹14,492.00");
    expect(words).toBe("Rupees Fourteen Thousand Four Hundred Ninety Two Only");
    expect(upi?.link).toContain("am=14492.00");
  });

  it("asks only for the balance by UPI, and for nothing once paid", () => {
    expect(view({ received: "492" }).upi?.link).toContain("am=14000.00");
    expect(view({ received: "14492" }).upi).toBeUndefined();
    expect(view({ currency: "USD" }).upi).toBeUndefined();
  });

  it("carries the export wording that matches the tax choice", () => {
    expect(view({ mode: "export" }).banner).toMatch(/WITHOUT PAYMENT OF/);
    expect(view({ mode: "export", exportWithTax: true }).banner).toMatch(
      /OPERATIONS ON PAYMENT OF INTEGRATED TAX$/,
    );
    expect(view({ mode: "gst" }).banner).toBe("");
  });

  it("drops GST details for an unregistered seller", () => {
    const text = JSON.stringify(view({ mode: "none" }));
    expect(text).not.toMatch(/GSTIN|PAN:|CGST|Place of supply/);
  });

  it("has column widths that fill the page", () => {
    for (const mode of ["gst", "supply", "export", "none"] as const) {
      const { items, taxTable } = view({ mode });
      for (const table of [items, taxTable]) {
        const sum = table?.columns.reduce((total, c) => total + c.width, 0);
        expect(sum ?? 100).toBeCloseTo(100, 6);
      }
    }
  });

  it("labels copies as rule 48 does", () => {
    expect(copyLabels({ ...config.example, copies: "goods" })).toEqual([
      "Original for recipient",
      "Duplicate for transporter",
      "Triplicate for supplier",
    ]);
  });
});

describe("findProblems", () => {
  it("is happy with the example", () => {
    expect(findProblems(config.example, "invoice")).toEqual([]);
  });

  it("wants an HSN code for registered buyers only", () => {
    const lines = [{ ...config.example.lines[0], code: "" }];
    const buyer = { ...config.example.buyer, gstin: "" };
    expect(findProblems({ ...config.example, lines }, "invoice")).toEqual([
      "Add the HSN or SAC code of Corrugated cartons, 3-ply.",
    ]);
    expect(
      findProblems({ ...config.example, lines, buyer }, "invoice"),
    ).toEqual([]);
  });

  it("catches a number GST won't accept", () => {
    const number = "INVOICE/2026-2027/0001";
    expect(findProblems({ ...config.example, number }, "invoice")).toHaveLength(
      1,
    );
  });
});

describe("characters", () => {
  it("finds letters the PDF font lacks, once each", () => {
    expect(undrawable(view())).toEqual([]);
    const notes = "नमस्ते मन";
    expect(undrawable(view({ notes }))).toContain("न");
    expect(new Set(undrawable(view({ notes }))).size).toBe(
      undrawable(view({ notes })).length,
    );
  });

  it("makes a safe file name", () => {
    expect(fileName(view(), "pdf")).toBe("Tax-Invoice-INV-26-27-001.pdf");
    expect(fileName(view({ number: "../../x" }), "pdf")).toBe(
      "Tax-Invoice-x.pdf",
    );
  });
});
