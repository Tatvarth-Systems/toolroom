import { HandCoins } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "commission-calculator",
  name: "Commission Calculator",
  seoTitle: "Sales Commission Calculator: Flat, Slab and TDS",
  description:
    "Work out sales commission at one rate or in slabs, with fixed pay and 2% TDS for agents. See how much each slab adds. Free and private.",
  tagline: "Work out sales commission at a flat rate or in slabs.",
  category: "business",
  group: "pricing",
  audiences: ["small-business", "finance", "marketers", "hr-teams"],
  keywords: [
    "commission calculator",
    "sales commission calculator",
    "slab commission calculator",
    "tiered commission calculator",
    "commission percentage calculator",
    "incentive calculator for sales team",
    "tds on commission calculator",
    "agent commission calculator india",
  ],
  icon: HandCoins,
  related: ["tds-calculator", "salary-slip-generator", "margin-calculator"],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
});
