import { Landmark } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "iban-validator",
  name: "IBAN Validator",
  seoTitle: "IBAN Checker: Validate One IBAN or a Whole List",
  description:
    "Check the length, format and check digits of an IBAN from any of 111 countries before you pay. Paste one or a whole list. Nothing leaves your device.",
  tagline: "Find the typing error in an IBAN before the bank does.",
  category: "country-tools",
  group: "europe",
  audiences: ["small-business", "finance"],
  keywords: [
    "iban validator",
    "iban checker",
    "check iban",
    "validate iban",
    "iban check digit",
    "bulk iban checker",
    "iban length by country",
    "iban format",
    "iban example",
  ],
  icon: Landmark,
  related: [
    "eu-vat-number-validator",
    "e-invoice-viewer",
    "e-invoice-generator",
    "invoice-generator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
