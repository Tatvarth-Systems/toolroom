import { BLANK_DRAFT } from "../_documents/draft";
import type { DocumentConfig } from "../_documents/types";

/**
 * Example details are made up. Their PANs contain 0000, which is never issued, so the GSTINs pass
 * the format check but belong to nobody; "yourshop@bank" isn't a real UPI handle either.
 */
export const config: DocumentConfig = {
  slug: "gst-invoice-generator",
  noun: "invoice",
  prefix: "INV",
  invoice: true,
  statutory: true,
  payment: true,
  copySet: "invoice",
  party: { section: "Customer", heading: "Bill to", word: "customer" },
  due: { form: "Due date (optional)", paper: "Due date", days: 30 },
  reference: { form: "PO or reference (optional)", paper: "PO or reference" },
  modes: [
    {
      value: "gst",
      label: "Tax invoice (GST charged)",
      title: "Tax Invoice",
      hint: "For taxable goods or services, if you are registered for GST",
    },
    {
      value: "supply",
      label: "Bill of supply (no GST charged)",
      title: "Bill of Supply",
      hint: "For exempt goods or services, or if you are under the composition scheme",
    },
    {
      value: "export",
      label: "Export invoice",
      title: "Export Invoice",
      hint: "For customers outside India, or an SEZ unit",
    },
    {
      value: "none",
      label: "Invoice, not registered for GST",
      title: "Invoice",
      hint: "No GSTIN and no tax columns",
    },
  ],
  example: {
    ...BLANK_DRAFT,
    seller: {
      name: "Kaveri Print Works",
      address: "14 Lane 3, Shukrawar Peth\nPune 411002",
      gstin: "27AAAFK0000B1ZG",
      state: "27",
      email: "accounts@example.com",
      phone: "",
    },
    buyer: {
      name: "Amrit Foods",
      address: "Plot 8, Ambad Industrial Area\nNashik 422010",
      gstin: "27AAAFM0000C1ZC",
      state: "27",
      email: "",
      phone: "",
    },
    number: "INV/26-27/001",
    date: "2026-12-17",
    dueDate: "2027-01-17",
    lines: [
      {
        id: "1",
        description: "Corrugated cartons, 3-ply",
        details: "12 × 10 × 8 in, one-colour print",
        code: "4819",
        quantity: "500",
        unit: "pcs",
        rate: "18.50",
        discount: "",
        gstRate: "5",
      },
      {
        id: "2",
        description: "Label design",
        details: "",
        code: "998391",
        quantity: "1",
        unit: "job",
        rate: "4500",
        discount: "10",
        gstRate: "18",
      },
    ],
    bank: {
      accountName: "Kaveri Print Works",
      accountNumber: "000000000000",
      ifsc: "ABCD0000000",
      swift: "",
      bankName: "Your bank, Pune",
    },
    upiId: "yourshop@bank",
    terms: "Please pay within 30 days.",
  },
};
