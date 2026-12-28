import { describe, expect, it } from "vitest";

import { BANK_FIELDS, BOOK_FIELDS } from "../bank-reconciliation/logic";
import { GST_FIELDS } from "../gstr-2b-reconciliation/logic";
import { findLayout, readPaise, type FieldSpec } from "./columns";

/** Finds the heading chosen for each field. */
const chosen = (rows: string[][], fields: readonly FieldSpec[]) => {
  const { headers, columns, firstRow } = findLayout(
    { name: "x", rows },
    fields,
  );
  return {
    firstRow,
    ...Object.fromEntries(
      Object.entries(columns).map(([id, index]) => [id, headers[index]]),
    ),
  };
};

describe("findLayout", () => {
  it("reads headings spread over two rows under a title", () => {
    const rows = [
      ["Goods and Services Tax - GSTR-2B"],
      ["Taxable inward supplies received from registered persons"],
      [
        "GSTIN of supplier",
        "Trade/Legal name",
        "Invoice Details",
        "",
        "",
        "",
        "Place of supply",
        "Supply Attract Reverse Charge",
        "Rate(%)",
        "Taxable Value (₹)",
        "Tax Amount",
        "",
        "",
        "",
        "ITC Availability",
      ],
      [
        "",
        "",
        "Invoice number",
        "Invoice type",
        "Invoice Date",
        "Invoice Value(₹)",
        "",
        "",
        "",
        "",
        "Integrated Tax(₹)",
        "Central Tax(₹)",
        "State/UT Tax(₹)",
        "Cess(₹)",
        "",
      ],
      [
        "27AAPFU0939F1ZV",
        "Acme",
        "A-1",
        "Regular",
        "01/11/2026",
        "118",
        "27",
        "No",
        "18",
        "100",
        "0",
        "9",
        "9",
        "0",
        "Yes",
      ],
    ];
    expect(chosen(rows, GST_FIELDS)).toEqual({
      firstRow: 4,
      gstin: "GSTIN of supplier",
      number: "Invoice number",
      date: "Invoice Date",
      taxable: "Taxable Value (₹)",
      igst: "Integrated Tax(₹)",
      cgst: "Central Tax(₹)",
      sgst: "State/UT Tax(₹)",
      cess: "Cess(₹)",
      type: "Invoice type",
      credit: "ITC Availability",
      name: "Trade/Legal name",
    });
  });

  it("prefers the supplier's own number in a purchase register", () => {
    const rows = [
      [
        "Date",
        "Particulars",
        "Voucher Type",
        "Voucher No.",
        "Supplier Invoice No.",
        "Supplier Invoice Date",
        "GSTIN/UIN",
        "Taxable Amount",
        "IGST",
        "CGST",
        "SGST",
        "IGST Rate",
      ],
    ];
    expect(chosen(rows, GST_FIELDS)).toMatchObject({
      number: "Supplier Invoice No.",
      date: "Supplier Invoice Date",
      name: "Particulars",
      type: "Voucher Type",
      igst: "IGST",
    });
  });

  it("reads bank statements and turns debit and credit around for the books", () => {
    expect(
      chosen(
        [
          [
            "Txn Date",
            "Value Date",
            "Description",
            "Ref No./Cheque No.",
            "Debit",
            "Credit",
            "Balance",
          ],
        ],
        BANK_FIELDS,
      ),
    ).toEqual({
      firstRow: 1,
      date: "Txn Date",
      out: "Debit",
      in: "Credit",
      reference: "Ref No./Cheque No.",
      text: "Description",
    });
    expect(
      chosen(
        [["Date", "Particulars", "Vch No.", "Debit", "Credit"]],
        BOOK_FIELDS,
      ),
    ).toMatchObject({ in: "Debit", out: "Credit" });
    expect(
      chosen(
        [["Date", "Narration", "Amount", "Dr/Cr", "Balance Amount"]],
        BANK_FIELDS,
      ),
    ).toMatchObject({ amount: "Amount", direction: "Dr/Cr" });
  });
});

describe("readPaise", () => {
  it.each([
    ["1,18,000.50", 11_800_050],
    ["₹ 500", 50_000],
    ["(250.00)", -25_000],
    ["250.00-", -25_000],
    ["1,000.00 Cr", 100_000],
    ["000500.00", 50_000],
    [".50", 50],
    ["-", 0],
    ["", 0],
    ["abc", undefined],
  ])("reads %s", (text, paise) => {
    expect(readPaise(text)).toBe(paise);
  });
});
