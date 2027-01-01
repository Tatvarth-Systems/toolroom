import { PoundSterling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "uk-vat-calculator",
  name: "UK VAT Calculator",
  seoTitle: "UK VAT Calculator: Add or Remove 20% or 5% VAT",
  description:
    "Add VAT to a price, take it out, or work back from the VAT alone. Covers the UK's 20%, 5% and 0% rates and shows each step. Free and private.",
  tagline: "Add or remove UK VAT, or find the price from the VAT alone.",
  category: "country-tools",
  group: "united-kingdom",
  audiences: ["small-business", "finance"],
  keywords: [
    "vat calculator uk",
    "add vat calculator",
    "remove vat calculator",
    "reverse vat calculator",
    "20% vat calculator",
    "price excluding vat",
    "vat inclusive price calculator",
    "vat fraction 1/6",
  ],
  icon: PoundSterling,
  related: [
    "invoice-generator",
    "eu-vat-calculator",
    "uk-late-payment-interest-calculator",
    "uk-employer-cost-calculator",
    "margin-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "GB",
});
