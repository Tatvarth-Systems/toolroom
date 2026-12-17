import { describe, expect, it } from "vitest";

import { undrawable } from "../_documents/characters";
import { config as invoice } from "../gst-invoice-generator/config";
import { invoiceToReceipt, kind } from "./kind";
import { PLACE_UNKNOWN, readReceipt, type ReceiptDraft } from "./logic";

const TODAY = "2026-12-17";
const voucher: ReceiptDraft = {
  ...kind.example,
  kind: "voucher",
  amount: "11,800",
  gstRate: "18",
};

describe("readReceipt", () => {
  it("finds the tax inside an advance", () => {
    expect(readReceipt(voucher).tax).toMatchObject({
      taxable: 10000,
      cgst: 900,
      sgst: 900,
      total: 11800,
    });
  });

  it("uses IGST when the place of supply isn't known", () => {
    const { supply, tax } = readReceipt({
      ...voucher,
      placeOfSupply: PLACE_UNKNOWN,
    });
    expect(supply).toBe("inter");
    expect(tax.igst).toBe(1800);
  });

  it("takes the whole advance as value under reverse charge", () => {
    const { tax } = readReceipt({ ...voucher, reverseCharge: true });
    expect(tax.taxable).toBe(11800);
    expect(tax.tax).toBe(2124);
  });

  it("leaves the balance out unless it knows what was owed", () => {
    expect(readReceipt(kind.example).balance).toBe(4492);
    expect(readReceipt({ ...kind.example, owed: "" }).balance).toBeUndefined();
    expect(readReceipt({ ...kind.example, amount: "x" }).amount).toBe(0);
  });
});

describe("payment receipt", () => {
  it("has an example with nothing to fix, drawable in the PDF font", () => {
    expect(kind.problems(kind.example)).toEqual([]);
    expect(undrawable(kind.view(kind.example))).toEqual([]);
  });

  it("shows due, received and balance", () => {
    expect(kind.view(kind.example).totals.map((row) => row.value)).toEqual([
      "₹14,492.00",
      "₹10,000.00",
      "₹4,492.00",
    ]);
  });

  it("shows what rule 50 asks for on a voucher", () => {
    const { title, facts, totals } = kind.view(voucher);
    expect(title).toBe("Receipt Voucher");
    expect(JSON.stringify(kind.view(voucher))).not.toContain("INV/26-27/001");
    expect(kind.problems({ ...voucher, owed: "1" })).toEqual([]);
    expect(facts).toContainEqual({ label: "Reverse charge", value: "No" });
    expect(facts).toContainEqual({
      label: "Place of supply",
      value: "Maharashtra (27)",
    });
    expect(totals.map((row) => row.label)).toEqual([
      "Advance before tax",
      "CGST",
      "SGST",
      "Amount received",
    ]);
  });

  it("reminds about the revenue stamp and the cash limit", () => {
    const draft = { ...kind.example, owed: "", stamp: false };
    expect(kind.problems({ ...draft, amount: "5000" })).toEqual([]);
    expect(kind.problems({ ...draft, amount: "5001" })[0]).toMatch(/stamp/);
    const cash = { ...draft, stamp: true, method: "Cash" };
    expect(kind.problems({ ...cash, amount: "199999" })).toEqual([]);
    expect(kind.problems({ ...cash, amount: "200000" })[0]).toMatch(/₹2 lakh/);
  });

  it("starts from an invoice with the balance, but never calls dollars rupees", () => {
    const paid = { ...invoice.example, received: "4492" };
    expect(
      kind.restore(invoiceToReceipt.convert(paid, TODAY), TODAY),
    ).toMatchObject({
      amount: "10000",
      owed: "10000",
      invoice: "INV/26-27/001",
      number: "RC/26-27/001",
    });
    expect(
      invoiceToReceipt.convert({ ...paid, currency: "USD" }, TODAY),
    ).toMatchObject({ amount: "", owed: "" });
  });

  it("repairs damaged saved data", () => {
    expect(
      kind.restore({ kind: "x", method: 4, amount: "5" }, TODAY),
    ).toMatchObject({ kind: "plain", method: "UPI", amount: "5", date: TODAY });
    expect(kind.restore(undefined, TODAY)).toBeUndefined();
  });
});
