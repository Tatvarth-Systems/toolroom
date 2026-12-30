import { Waves } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "langelier-index-calculator",
  name: "Langelier Index Calculator",
  seoTitle: "Langelier Index Calculator (LSI) with Ryznar Index",
  description:
    "Will your water form scale or eat into pipes? Get the Langelier and Ryznar index from pH, temperature, TDS, calcium and alkalinity, step by step.",
  tagline: "See if water tends to form scale or to dissolve it.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "langelier saturation index calculator",
    "lsi calculator water",
    "ryznar stability index calculator",
    "scaling index calculator",
    "boiler and cooling water lsi",
    "corrosive water index",
    "phs calculation water",
    "calcium carbonate saturation",
  ],
  icon: Waves,
  related: [
    "water-hardness-calculator",
    "water-analysis-checker",
    "drinking-water-standards-checker",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
