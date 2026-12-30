import { Flame } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "natural-gas-converter",
  name: "Natural Gas Converter",
  seoTitle: "Natural Gas Converter: SCM to MMBtu, kg and Gas Bill Check",
  description:
    "Convert natural gas between SCM, MMBtu, kg, tonnes of LNG, scf and kWh by its calorific value, and check a PNG bill priced on gross or net heat.",
  tagline: "SCM, MMBtu and kg by calorific value, and a bill check.",
  category: "petroleum",
  group: "gas-and-safety",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "scm to mmbtu",
    "mmbtu to scm conversion",
    "natural gas unit converter",
    "png bill calculation",
    "gcv ncv gas bill",
    "cng kg to scm",
    "mmscmd to mmtpa",
    "gas calorific value conversion",
    "lng tonne to scm",
    "industrial png bill check",
  ],
  icon: Flame,
  related: [
    "industrial-fuel-cost-calculator",
    "energy-converter",
    "pipeline-volume-calculator",
    "barrels-to-tonnes-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
