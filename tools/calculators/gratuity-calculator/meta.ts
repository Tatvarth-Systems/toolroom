import { HandCoins } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gratuity-calculator",
  name: "Gratuity Calculator",
  seoTitle: "Gratuity Calculator under the New Labour Code",
  description:
    "Work out gratuity from your joining and leaving dates under the labour code, with the half-of-pay wage rule and fixed-term contracts included.",
  tagline: "Find out what gratuity you are owed when you leave.",
  category: "calculators",
  group: "salary-and-tax",
  audiences: ["finance", "small-business", "hr-teams", "job-seekers"],
  keywords: [
    "gratuity calculator",
    "gratuity formula",
    "gratuity new labour code",
    "gratuity after 5 years",
    "gratuity 4 years 8 months",
    "fixed term employee gratuity",
    "gratuity 15 26",
    "gratuity limit 20 lakh",
    "gratuity eligibility",
  ],
  icon: HandCoins,
  related: [
    "uae-gratuity-calculator",
    "in-hand-salary-calculator",
    "epf-calculator",
    "date-difference-calculator",
    "income-tax-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
