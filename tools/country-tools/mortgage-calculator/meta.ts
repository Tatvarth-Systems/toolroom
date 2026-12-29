import { House } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mortgage-calculator",
  name: "Mortgage Calculator",
  seoTitle: "Mortgage Calculator with Taxes, Insurance, PMI and HOA",
  description:
    "Work out the full monthly payment on a US home: principal, interest, property tax, insurance, PMI and HOA. See when PMI ends and what paying extra saves.",
  tagline: "See the whole monthly cost of a home, not only the loan.",
  category: "country-tools",
  group: "united-states",
  audiences: ["finance"],
  keywords: [
    "mortgage calculator",
    "mortgage payment calculator",
    "mortgage calculator with pmi",
    "piti calculator",
    "house payment calculator",
    "mortgage calculator with taxes and insurance",
    "extra mortgage payment calculator",
    "mortgage amortization schedule",
    "when does pmi go away",
  ],
  icon: House,
  related: [
    "canada-mortgage-calculator",
    "loan-prepayment-calculator",
    "emi-calculator",
    "us-paycheck-calculator",
    "compound-interest-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "US",
});
