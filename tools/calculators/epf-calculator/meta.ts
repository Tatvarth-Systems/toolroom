import { Vault } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "epf-calculator",
  name: "EPF Calculator",
  seoTitle: "EPF Calculator with the New ₹25,000 Wage Ceiling",
  description:
    "Split your monthly PF between you, your employer and the pension scheme at the new ₹25,000 ceiling, and see the balance grow year by year.",
  tagline: "See your monthly PF split and what the balance becomes.",
  category: "calculators",
  group: "salary-and-tax",
  audiences: ["finance", "small-business", "hr-teams", "job-seekers"],
  keywords: [
    "epf calculator",
    "pf calculator",
    "pf wage ceiling 25000",
    "epf interest rate",
    "eps contribution 8.33",
    "pf balance at retirement",
    "vpf calculator",
    "employee provident fund",
    "employer pf contribution",
  ],
  icon: Vault,
  related: [
    "in-hand-salary-calculator",
    "gratuity-calculator",
    "sip-calculator",
    "ppf-calculator",
    "nps-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
