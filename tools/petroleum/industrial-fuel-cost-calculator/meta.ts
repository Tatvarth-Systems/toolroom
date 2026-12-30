import { Factory } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "industrial-fuel-cost-calculator",
  name: "Industrial Fuel Cost Calculator",
  seoTitle: "Industrial Fuel Cost Calculator: PNG vs LPG, Furnace Oil",
  description:
    "Compare natural gas, LPG, furnace oil, diesel, coal and electricity by the cost of useful heat. See monthly savings and the price where a switch pays.",
  tagline: "What a unit of useful heat costs with each fuel.",
  category: "petroleum",
  group: "gas-and-safety",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "png vs lpg cost comparison",
    "furnace oil vs natural gas cost",
    "industrial fuel cost calculator",
    "boiler fuel cost comparison",
    "cost per million kcal",
    "fuel switching savings",
    "lpg to png conversion savings",
    "cost of steam fuel comparison",
    "calorific value cost comparison",
  ],
  icon: Factory,
  related: [
    "natural-gas-converter",
    "lpg-tank-calculator",
    "electricity-cost-calculator",
    "break-even-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
