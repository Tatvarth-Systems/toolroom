import { GlassWater } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "drinking-water-standards-checker",
  name: "Drinking Water Standards Checker",
  seoTitle: "Drinking Water Limits: IS 10500, WHO, US EPA and EU",
  description:
    "Compare a water test report with IS 10500, WHO, US EPA and EU limits. Enter your figures, also ones like <0.005, and see what is over and by which rule.",
  tagline: "Compare your water report with four sets of limits.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "is 10500 limits",
    "drinking water standards",
    "water test report checker",
    "who drinking water guidelines values",
    "epa maximum contaminant levels list",
    "acceptable and permissible limit of water",
    "eu drinking water directive limits",
    "potable water tds limit",
    "is 10500 2012 parameters",
  ],
  icon: GlassWater,
  related: [
    "water-analysis-checker",
    "water-hardness-calculator",
    "chlorine-dose-calculator",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
