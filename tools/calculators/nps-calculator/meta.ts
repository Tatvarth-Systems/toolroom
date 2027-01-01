import { Umbrella } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "nps-calculator",
  name: "NPS Calculator",
  seoTitle: "NPS Calculator: Pension, Lump Sum and Tax at 60",
  description:
    "Estimate your NPS savings at retirement, the monthly pension and the lump sum. Uses the new 20% annuity rule and shows which part of it is taxed.",
  tagline: "Plan your NPS pension and lump sum under the new exit rules.",
  category: "calculators",
  group: "savings",
  audiences: ["finance"],
  keywords: [
    "nps calculator",
    "nps pension calculator",
    "national pension system calculator",
    "nps lump sum calculator",
    "nps 80 percent withdrawal",
    "nps annuity calculator",
    "nps tax on withdrawal",
    "nps retirement calculator",
  ],
  icon: Umbrella,
  related: [
    "epf-calculator",
    "ppf-calculator",
    "swp-calculator",
    "income-tax-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
