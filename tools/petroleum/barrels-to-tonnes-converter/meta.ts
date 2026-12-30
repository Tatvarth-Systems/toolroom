import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "barrels-to-tonnes-converter",
  name: "Barrels to Tonnes Converter",
  seoTitle: "Barrels to Tonnes Converter: Crude, Diesel, Petrol, LPG, KL",
  description:
    "Convert barrels, KL, litres and US gallons to tonnes and back for crude oil, petrol, diesel, jet fuel and LPG, by PPAC factors, density or API gravity.",
  tagline: "Barrels, KL and tonnes for each oil product.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "barrel to tonne conversion",
    "kl to mt diesel",
    "mt to kl conversion petrol",
    "barrels per tonne crude oil",
    "mbpd to mmtpa",
    "ppac conversion factors",
    "api gravity to barrels per tonne",
    "1 mt diesel in litres",
    "lpg mt to kl",
    "crude oil barrel to metric ton",
  ],
  icon: Scale,
  related: [
    "fuel-density-calculator",
    "tank-stock-calculator",
    "volume-converter",
    "weight-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
