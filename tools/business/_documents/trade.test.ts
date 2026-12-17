import { describe, expect, it } from "vitest";

import {
  config as creditNote,
  creditNoteDeadline,
} from "../credit-note-generator/config";
import {
  config as challan,
  challanToInvoice,
} from "../delivery-challan-generator/config";
import { config as invoice } from "../gst-invoice-generator/config";
import { config as proforma } from "../proforma-invoice-generator/config";
import { config as order } from "../purchase-order-generator/config";
import { config as quotation } from "../quotation-generator/config";
import { findProblems } from "./checks";
import { convertTo, tradeKind } from "./trade";
import type { DocumentConfig, DocumentDraft } from "./types";
import { buildView, copyLabels } from "./view";

const TODAY = "2026-12-17";
const configs = [invoice, quotation, proforma, order, creditNote, challan];

/** Builds a document's example with some fields changed. */
const view = (config: DocumentConfig, patch: Partial<DocumentDraft> = {}) =>
  buildView(config, { ...config.example, ...patch });

/** Reads a fact or total whose label starts with some text. */
const find = (
  rows: readonly { label: string; value: string }[],
  label: string,
) => rows.find((row) => row.label.startsWith(label))?.value;

describe("every item-based document", () => {
  it.each(configs)("$slug: has an example with nothing to fix", (config) => {
    expect(findProblems(config, config.example)).toEqual([]);
  });

  it.each(configs)("$slug: starts blank with a date and number", (config) => {
    const kind = tradeKind(config);
    const blank = kind.start(config.example, TODAY);
    expect(blank).toMatchObject({
      date: TODAY,
      number: `${config.prefix}/26-27/001`,
      mode: config.modes[0].value,
    });
    expect(kind.next[0].build(blank, TODAY).number).toBe(
      `${config.prefix}/26-27/002`,
    );
  });

  it.each(configs)("$slug: repairs a draft it can't use", (config) => {
    const draft = tradeKind(config).restore({ mode: "nope", date: 5 }, TODAY);
    expect(config.modes.map((mode) => mode.value)).toContain(draft?.mode);
    expect(draft?.date).toBe(TODAY);
  });
});

describe("quotation", () => {
  it("asks for the advance worked out on its page, by UPI too", () => {
    const { totals, upi, facts, counterSign } = view(quotation);
    expect(find(totals, "Total")).toBe("₹40,680.00");
    expect(find(totals, "Advance due (40%)")).toBe("₹16,272.00");
    expect(upi?.link).toContain("am=16272.00");
    expect(find(facts, "Valid until")).toBe("1 Jan 2027");
    expect(counterSign).not.toBe("");
  });

  it("shows no payment details when no advance is wanted", () => {
    const { payment, upi } = view(quotation, { advance: "" });
    expect(payment).toEqual([]);
    expect(upi).toBeUndefined();
  });
});

describe("proforma invoice", () => {
  it("bills in dollars and says it isn't a tax invoice", () => {
    const { totals, disclaimer, banner, upi } = view(proforma);
    expect(find(totals, "Total")).toBe("$2,900.00");
    expect(find(totals, "Advance")).toBe("$1,450.00");
    expect(disclaimer).toMatch(/not a tax invoice/);
    expect(banner).toBe("");
    expect(upi).toBeUndefined();
  });
});

describe("purchase order", () => {
  it("works the tax out from the supplier's state to the buyer's", () => {
    const { totals, facts } = view(order);
    expect(find(totals, "Taxable value")).toBe("₹62,500.00");
    expect(find(totals, "IGST")).toBe("₹11,250.00");
    expect(find(totals, "Order total")).toBe("₹73,750.00");
    expect(find(facts, "Place of supply")).toBe("Maharashtra (27)");
  });
});

describe("credit and debit notes", () => {
  it("credits what the page says, against the invoice", () => {
    const { title, totals, facts } = view(creditNote);
    expect(title).toBe("Credit Note");
    expect(find(totals, "Taxable value")).toBe("₹1,110.00");
    expect(find(totals, "Total credit")).toBe("₹1,166.00");
    expect(find(facts, "Original invoice")).toBe("INV/26-27/001");
    expect(find(facts, "Reason")).toBe("Goods returned");
  });

  it("becomes a debit note with its own title and total", () => {
    const { title, totals, footer } = view(creditNote, { variant: "debit" });
    expect(title).toBe("Debit Note");
    expect(find(totals, "Total debit")).toBe("₹1,166.00");
    expect(footer).toMatch(/^Debit Note/);
  });

  it("needs the original invoice", () => {
    const draft = { ...creditNote.example, reference: "", referenceDate: "" };
    expect(findProblems(creditNote, draft)).toEqual([
      "Add the original invoice number.",
      "Add the invoice date.",
    ]);
  });

  it("knows the 30 November deadline", () => {
    expect(creditNoteDeadline("2026-06-10")).toBe("2027-11-30");
    expect(creditNoteDeadline("2027-03-31")).toBe("2027-11-30");
    expect(creditNoteDeadline("2027-04-01")).toBe("2028-11-30");
    expect(creditNoteDeadline("")).toBeUndefined();
    const late = { ...creditNote.example, referenceDate: "2026-03-31" };
    expect(findProblems(creditNote, late)[0]).toMatch(/30 November 2026/);
    expect(findProblems(creditNote, { ...late, variant: "debit" })).toEqual([]);
  });
});

describe("delivery challan", () => {
  it("labels copies as rule 55 does", () => {
    expect(copyLabels(challan, challan.example)).toEqual([
      "Original for consignee",
      "Duplicate for transporter",
      "Triplicate for consigner",
    ]);
  });

  it("shows value without tax for job work, and tax for a supply", () => {
    expect(view(challan).taxTable).toBeUndefined();
    expect(find(view(challan).totals, "Value of goods")).toBe("₹26,600.00");
    expect(find(view(challan, { mode: "gst" }).totals, "CGST")).toBe(
      "₹2,394.00",
    );
  });

  it("drops the price columns when nobody typed a price", () => {
    const lines = challan.example.lines.map((line) => ({ ...line, rate: "" }));
    const { items, totals, words } = view(challan, { lines, mode: "none" });
    expect(items?.columns.map((column) => column.key)).toEqual([
      "index",
      "item",
      "code",
      "quantity",
    ]);
    expect(totals).toEqual([]);
    expect(words).toBe("");
  });

  it("asks for an e-way bill when rule 138 does", () => {
    const lines = [{ ...challan.example.lines[0], quantity: "6000" }];
    const big = { ...challan.example, lines };
    expect(findProblems(challan, big)[0]).toMatch(/₹50,000/);
    expect(findProblems(challan, { ...big, ewayBill: "1234" })[0]).toMatch(
      /12 digits/,
    );
    const buyer = { ...challan.example.buyer, gstin: "", state: "24" };
    expect(findProblems(challan, { ...challan.example, buyer })).toContain(
      "Job work sent to another state needs an e-way bill, whatever the value.",
    );
  });
});

describe("turning one document into another", () => {
  it("carries items and buyer, and points back at the quotation", () => {
    const { convert } = convertTo(invoice, "Make the invoice");
    const draft = tradeKind(invoice).restore(
      convert({ ...quotation.example, notes: "x" }, TODAY),
      TODAY,
    );
    expect(draft).toMatchObject({
      number: "INV/26-27/001",
      reference: "QT/26-27/001",
      buyer: quotation.example.buyer,
      lines: quotation.example.lines,
      dueDate: "",
      advance: "",
      notes: "",
    });
  });

  it("quotes the invoice's number and date on a credit note", () => {
    const { convert } = convertTo(creditNote, "Make a credit note");
    expect(convert(invoice.example, TODAY)).toMatchObject({
      number: "CN/26-27/001",
      reference: "INV/26-27/001",
      referenceDate: "2026-12-17",
    });
  });

  it("makes a tax invoice, not a bill of supply, from a job work challan", () => {
    const { convert } = convertTo(invoice, "Make it", challanToInvoice);
    expect(convert(challan.example, TODAY)).toMatchObject({ mode: "gst" });
  });
});
