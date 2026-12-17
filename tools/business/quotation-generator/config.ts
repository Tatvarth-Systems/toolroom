import { BLANK_DRAFT } from "../_documents/draft";
import type { DocumentConfig } from "../_documents/types";
import { config as invoice } from "../gst-invoice-generator/config";

/** Quotations: an offer with an end date, an optional advance and a place for the customer to accept. */
export const config: DocumentConfig = {
  slug: "quotation-generator",
  noun: "quotation",
  prefix: "QT",
  payment: "advance",
  advance: true,
  party: { section: "Customer", heading: "Quotation for", word: "customer" },
  due: {
    form: "Valid until (optional)",
    paper: "Valid until",
    days: 15,
    prefill: true,
  },
  reference: { form: "Their enquiry (optional)", paper: "Your enquiry" },
  counterSign: "Accepted by the customer",
  modes: [
    {
      value: "gst",
      label: "Quotation with GST",
      title: "Quotation",
      hint: "Shows the tax, so the customer sees the full cost",
    },
    {
      value: "none",
      label: "Quotation without GST",
      title: "Quotation",
      hint: "If you aren't registered, or want to quote before tax",
      optionalGstin: true,
    },
    {
      value: "export",
      label: "Quotation for a customer abroad",
      title: "Quotation",
      hint: "Quote in dollars, euros or another currency",
    },
  ],
  example: {
    ...BLANK_DRAFT,
    seller: invoice.example.seller,
    buyer: invoice.example.buyer,
    number: "QT/26-27/001",
    date: "2026-12-17",
    dueDate: "2027-01-01",
    reference: "Email of 14 December",
    lines: [
      {
        id: "1",
        description: "Printed gift boxes",
        details: "8 × 8 × 4 in, 300 gsm board, four-colour print, matt finish",
        code: "4819",
        quantity: "1000",
        unit: "pcs",
        rate: "32",
        discount: "",
        gstRate: "5",
      },
      {
        id: "2",
        description: "Box artwork",
        details: "Two rounds of changes included",
        code: "998391",
        quantity: "1",
        unit: "job",
        rate: "6000",
        discount: "",
        gstRate: "18",
      },
    ],
    advance: "40",
    bank: invoice.example.bank,
    upiId: invoice.example.upiId,
    terms:
      "Delivery within 12 days of artwork approval.\nFreight to Nashik is included. Extra changes to the artwork cost ₹800 each.",
  },
};
