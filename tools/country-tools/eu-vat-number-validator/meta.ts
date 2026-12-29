import { BadgeCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "eu-vat-number-validator",
  name: "EU VAT Number Validator",
  seoTitle: "EU VAT Number Checker: Format and Check Digits",
  description:
    "Check VAT numbers from all 27 EU countries and Northern Ireland for typing errors. See what is wrong, paste a whole list and save the result as CSV.",
  tagline: "Catch wrong VAT numbers before they end up on an invoice.",
  category: "country-tools",
  group: "europe",
  audiences: ["small-business", "finance"],
  keywords: [
    "eu vat number validator",
    "vat number checker",
    "vat number format",
    "validate vat number",
    "vat id check",
    "ust-idnr prüfen",
    "vat number format by country",
    "bulk vat number check",
    "vies format check",
  ],
  icon: BadgeCheck,
  related: [
    "eu-vat-calculator",
    "iban-validator",
    "e-invoice-generator",
    "invoice-generator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
