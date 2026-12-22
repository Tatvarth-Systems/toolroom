import { Plug } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "electricity-cost-calculator",
  name: "Electricity Cost Calculator",
  seoTitle: "Electricity Cost Calculator with Appliances and Slab Rates",
  description:
    "Find what each appliance costs to run, or work out a monthly bill from units and slab rates, with fixed charges and duty. Use your own tariff.",
  tagline: "See what your appliances cost and how your bill adds up.",
  category: "calculators",
  group: "home",
  audiences: ["students", "small-business"],
  keywords: [
    "electricity cost calculator",
    "electricity bill calculator",
    "appliance power consumption calculator",
    "ac electricity cost",
    "units to rupees",
    "kwh cost calculator",
    "slab rate electricity bill",
    "watts to units",
  ],
  icon: Plug,
  related: ["power-converter", "energy-converter", "fuel-cost-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
