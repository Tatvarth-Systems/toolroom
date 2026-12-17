import { BLANK_DRAFT } from "../_documents/draft";
import type { DocumentConfig } from "../_documents/types";
import { config as invoice } from "../gst-invoice-generator/config";

/** Proforma invoices: the bill before the sale, marked as not being a tax invoice. */
export const config: DocumentConfig = {
  slug: "proforma-invoice-generator",
  noun: "proforma",
  prefix: "PI",
  payment: true,
  advance: true,
  party: { section: "Customer", heading: "Proforma for", word: "customer" },
  due: {
    form: "Valid until (optional)",
    paper: "Valid until",
    days: 30,
    prefill: true,
  },
  reference: {
    form: "PO or quotation (optional)",
    paper: "PO or quotation",
  },
  disclaimer:
    "This is a proforma invoice, not a tax invoice. No supply has been made, and input tax credit can't be claimed on it.",
  modes: [
    {
      value: "gst",
      label: "Proforma with GST",
      title: "Proforma Invoice",
      hint: "Shows the tax the final invoice will carry",
    },
    {
      value: "export",
      label: "Proforma for export",
      title: "Proforma Invoice",
      hint: "For customers outside India, in their currency",
    },
    {
      value: "none",
      label: "Proforma without GST",
      title: "Proforma Invoice",
      hint: "If you aren't registered, or sell exempt items",
      optionalGstin: true,
    },
  ],
  example: {
    ...BLANK_DRAFT,
    mode: "export",
    currency: "USD",
    seller: invoice.example.seller,
    buyer: {
      name: "Northgate Gifts LLC",
      address: "400 Example Avenue\nAustin, TX 78701",
      gstin: "",
      state: "",
      email: "buying@example.com",
      phone: "",
    },
    country: "United States of America",
    number: "PI/26-27/001",
    date: "2026-12-17",
    dueDate: "2027-01-16",
    reference: "PO 4471",
    exchangeRate: "",
    lines: [
      {
        id: "1",
        description: "Block-printed gift boxes",
        details: "Set of three sizes, handmade paper",
        code: "4819",
        quantity: "600",
        unit: "sets",
        rate: "4.20",
        discount: "",
        gstRate: "5",
      },
      {
        id: "2",
        description: "Sea freight to Houston",
        details: "CIF, about 35 days",
        code: "9965",
        quantity: "1",
        unit: "",
        rate: "380",
        discount: "",
        gstRate: "5",
      },
    ],
    advance: "50",
    bank: { ...invoice.example.bank, swift: "ABCDINBB000" },
    terms: "Production starts when the advance arrives.",
  },
};
