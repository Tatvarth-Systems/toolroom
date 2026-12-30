import { parseDay } from "@/lib/dates";

import { BLANK_DRAFT } from "../_documents/draft";
import type { DocumentConfig, DocumentDraft } from "../_documents/types";
import { config as invoice } from "../gst-invoice-generator/config";

/**
 * Returns the last day a credit note for an invoice can cut the seller's GST: 30 November after the
 * financial year of the supply (section 34 of the CGST Act). Filing the annual return earlier ends it sooner.
 */
export const creditNoteDeadline = (invoiceDate: string): string | undefined => {
  if (parseDay(invoiceDate) === undefined) return undefined;
  const [year, month] = invoiceDate.split("-").map(Number);
  return `${month >= 4 ? year + 1 : year}-11-30`;
};

/** Adds the reminders only credit and debit notes need. */
const checkNote = (draft: DocumentDraft): string[] => {
  const deadline = creditNoteDeadline(draft.referenceDate);
  const problems: string[] = [];
  if (draft.date && draft.referenceDate > draft.date)
    problems.push("The invoice date is after the date of this note.");
  if (
    (draft.mode === "gst" ||
      (draft.mode === "export" && draft.exportWithTax)) &&
    draft.variant !== "debit" &&
    deadline &&
    draft.date > deadline
  ) {
    problems.push(
      `This is past 30 November ${deadline.slice(0, 4)}, so the note can't lower your GST on that invoice. You can still use it to settle the money.`,
    );
  }
  return problems;
};

/** Credit notes and, with the same form, debit notes. Both point back at the invoice they change. */
export const config: DocumentConfig = {
  slug: "credit-note-generator",
  noun: "note",
  prefix: "CN",
  statutory: true,
  party: { section: "Customer", heading: "Issued to", word: "customer" },
  reference: {
    form: "Original invoice number",
    paper: "Original invoice",
    required: true,
    date: { form: "Original invoice date", paper: "Invoice date" },
  },
  variants: [
    {
      value: "credit",
      label: "Credit note",
      title: "Credit Note",
      hint: "The customer owes you less than the invoice says",
      prefix: "CN",
      totalLabel: "Total credit",
      reasons: [
        "Goods returned",
        "Price or taxable value was too high",
        "GST charged was too high",
        "Goods or service fell short",
        "Discount given after the sale",
      ],
    },
    {
      value: "debit",
      label: "Debit note",
      title: "Debit Note",
      hint: "The customer owes you more than the invoice says",
      prefix: "DN",
      totalLabel: "Total debit",
      reasons: [
        "Price or taxable value was too low",
        "GST charged was too low",
      ],
    },
  ],
  modes: [
    {
      value: "gst",
      label: "The invoice charged GST",
      title: "Credit Note",
      hint: "Use the same GST rates as the invoice",
    },
    {
      value: "supply",
      label: "It was a bill of supply",
      title: "Credit Note",
      hint: "For exempt goods or a composition dealer",
    },
    {
      value: "export",
      label: "It was an export invoice",
      title: "Credit Note",
      hint: "For customers outside India, or an SEZ unit",
    },
    {
      value: "none",
      label: "I'm not registered for GST",
      title: "Credit Note",
      hint: "No GSTIN and no tax columns",
    },
  ],
  check: checkNote,
  example: {
    ...BLANK_DRAFT,
    variant: "credit",
    seller: invoice.example.seller,
    buyer: invoice.example.buyer,
    number: "CN/26-27/001",
    date: "2026-12-17",
    reference: "INV/26-27/001",
    referenceDate: "2026-11-27",
    reason: "Goods returned",
    lines: [
      {
        id: "1",
        description: "Corrugated cartons, 3-ply",
        details: "60 of 500 returned, crushed in transit",
        code: "4819",
        quantity: "60",
        unit: "pcs",
        rate: "18.50",
        discount: "",
        gstRate: "5",
      },
    ],
    notes: "To be set off against your next invoice.",
  },
};
