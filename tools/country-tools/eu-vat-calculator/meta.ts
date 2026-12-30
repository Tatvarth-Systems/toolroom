import { Euro } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "eu-vat-calculator",
  name: "EU VAT Calculator",
  seoTitle: "EU VAT Calculator: Current Rates for 27 Countries",
  description:
    "Add or remove VAT at the rate of any EU country, standard or reduced. Includes a table of the current rates and names of the tax. Free, no sign-up.",
  tagline: "Add or remove VAT for all 27 EU countries.",
  category: "country-tools",
  group: "europe",
  audiences: ["small-business", "finance"],
  keywords: [
    "eu vat calculator",
    "vat calculator europe",
    "eu vat rates",
    "vat rates by country",
    "vat calculator germany",
    "vat calculator france",
    "mwst calculator",
    "remove vat europe",
    "reduced vat rates eu",
  ],
  icon: Euro,
  related: [
    "uk-vat-calculator",
    "eu-vat-number-validator",
    "e-invoice-generator",
    "invoice-generator",
    "margin-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
