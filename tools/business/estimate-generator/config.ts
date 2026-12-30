import type { BillingConfig } from "../_billing/types";

/** Estimates: a likely price with an end date, an optional deposit and a place to sign. */
export const config: BillingConfig = {
  slug: "estimate-generator",
  noun: "estimate",
  title: "Estimate",
  prefix: "EST",
  buyerHeading: "Estimate for",
  totalLabel: "Estimated total",
  due: { form: "Valid until", paper: "Valid until", days: 30 },
  reference: { form: "Job or enquiry (optional)", paper: "Job" },
  bill: false,
  counterSign: "Accepted by the customer",
  example: {
    lines: [
      {
        id: "1",
        description: "Shop window lettering",
        details: "Cut vinyl, two colors, up to 3 square meters",
        quantity: "1",
        unit: "",
        rate: "420",
        tax: "",
        tax2: "",
      },
      {
        id: "2",
        description: "Fitting",
        details: "Two people. Time is a guess until we see the old lettering",
        quantity: "6",
        unit: "hours",
        rate: "55",
        tax: "",
        tax2: "",
      },
      {
        id: "3",
        description: "Removing the old lettering",
        details: "If needed",
        quantity: "2",
        unit: "hours",
        rate: "55",
        tax: "",
        tax2: "",
      },
    ],
    notes: "",
    terms:
      "This is an estimate, not a fixed price. We will ask you before any work that takes the total more than 10% higher.",
    deposit: "25",
  },
};
