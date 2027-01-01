import { TrendingUp } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compound-interest-calculator",
  name: "Compound Interest Calculator",
  seoTitle: "Compound Interest Calculator with Monthly Additions",
  description:
    "Work out compound or simple interest with yearly, quarterly, monthly or daily compounding, add money every month, and see the growth year by year.",
  tagline: "See how savings grow with compound interest, year by year.",
  category: "calculators",
  group: "finance",
  audiences: ["finance", "students", "educators"],
  keywords: [
    "compound interest calculator",
    "simple interest calculator",
    "compound interest formula",
    "monthly compounding",
    "interest on interest",
    "savings calculator",
    "effective annual rate",
    "compound interest with monthly contributions",
  ],
  icon: TrendingUp,
  related: [
    "fd-rd-calculator",
    "sip-calculator",
    "cagr-calculator",
    "ppf-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
