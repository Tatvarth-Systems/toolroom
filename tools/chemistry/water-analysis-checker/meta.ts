import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "water-analysis-checker",
  name: "Water Analysis Checker",
  seoTitle: "Ion Balance Calculator: Check a Water Analysis",
  description:
    "Do the cations and anions of a water report add up? Check the ion balance, conductivity and TDS, and see which side to test again if they don't.",
  tagline: "Find out if the figures of a water report fit together.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "ion balance calculator",
    "cation anion balance water",
    "charge balance error calculator",
    "meq/l calculator water",
    "check water analysis report",
    "tds to conductivity ratio",
    "mg/l to meq/l converter",
    "apha 1030e correctness of analysis",
  ],
  icon: Scale,
  related: [
    "water-hardness-calculator",
    "drinking-water-standards-checker",
    "concentration-converter",
    "replicate-results-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
