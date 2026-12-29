import { House } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "canada-mortgage-calculator",
  name: "Canada Mortgage Calculator",
  seoTitle: "Canada Mortgage Calculator with CMHC Insurance",
  description:
    "Work out a Canadian mortgage payment with CMHC insurance, twice-yearly compounding and accelerated payments. See the balance left when your term ends.",
  tagline: "Get the payment a Canadian lender would quote, insurance included.",
  category: "country-tools",
  group: "canada-australia-uae",
  audiences: ["finance"],
  keywords: [
    "canada mortgage calculator",
    "mortgage calculator canada",
    "cmhc insurance calculator",
    "mortgage payment calculator canada",
    "accelerated bi weekly mortgage calculator",
    "mortgage renewal balance",
    "minimum down payment canada",
    "mortgage stress test calculator",
    "canadian mortgage compounding",
  ],
  icon: House,
  related: [
    "canada-take-home-pay-calculator",
    "mortgage-calculator",
    "loan-prepayment-calculator",
    "canada-sales-tax-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "CA",
});
