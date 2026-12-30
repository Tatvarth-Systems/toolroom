import { ReceiptIndianRupee } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "income-tax-calculator",
  name: "Income Tax Calculator",
  seoTitle: "Income Tax Calculator 2026-27: New vs Old Regime",
  description:
    "Compare income tax under the new and old regime for tax year 2026-27, see each slab, and find how much in deductions makes the old regime worth it.",
  tagline: "See your tax in both regimes and which one costs you less.",
  category: "calculators",
  group: "salary-and-tax",
  audiences: ["finance", "small-business", "job-seekers", "hr-teams"],
  keywords: [
    "income tax calculator",
    "income tax calculator 2026-27",
    "new vs old tax regime",
    "old regime or new regime",
    "income tax slab 2026-27",
    "tax on salary",
    "tax year 2026-27",
    "rebate 12 lakh",
    "marginal relief",
    "section 156 rebate",
    "section 87a",
  ],
  icon: ReceiptIndianRupee,
  related: [
    "in-hand-salary-calculator",
    "hra-exemption-calculator",
    "tds-calculator",
    "epf-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
