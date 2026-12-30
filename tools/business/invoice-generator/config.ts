import type { BillingConfig } from "../_billing/types";

/** Invoices in any currency, with whatever tax the seller charges, or none. */
export const config: BillingConfig = {
  slug: "invoice-generator",
  noun: "invoice",
  title: "Invoice",
  prefix: "INV",
  buyerHeading: "Bill to",
  totalLabel: "Total",
  due: { form: "Payment due", paper: "Payment due", days: 30 },
  reference: {
    form: "Their order number (optional)",
    paper: "Your reference",
  },
  bill: true,
  counterSign: "",
  example: {
    lines: [
      {
        id: "1",
        description: "Loyalty cards",
        details: "Double-sided, 400 gsm, rounded corners",
        quantity: "1000",
        unit: "pcs",
        rate: "0.12",
        tax: "",
        tax2: "",
      },
      {
        id: "2",
        description: "Menu boards",
        details: "Printed both sides, wipe-clean",
        quantity: "4",
        unit: "pcs",
        rate: "38",
        tax: "",
        tax2: "",
      },
      {
        id: "3",
        description: "Menu design",
        details: "Two rounds of changes",
        quantity: "5",
        unit: "hours",
        rate: "65",
        tax: "",
        tax2: "",
      },
    ],
    notes: "Thank you for your business.",
    terms: "Please pay within 30 days and quote the invoice number.",
    deposit: "",
  },
};
