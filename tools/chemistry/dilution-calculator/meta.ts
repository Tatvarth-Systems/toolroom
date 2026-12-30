import { Pipette } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "dilution-calculator",
  name: "Dilution Calculator",
  seoTitle: "Dilution Calculator: C1V1 = C2V2 and Serial Dilution",
  description:
    "Find how much stock and diluent you need with C1V1 = C2V2, or plan a serial dilution tube by tube. Works with M, %, mg/L and \u00d7 stocks.",
  tagline:
    "Stock and diluent for one step, or a whole serial dilution tube by tube.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "dilution calculator",
    "c1v1 c2v2 calculator",
    "serial dilution calculator",
    "dilution factor calculator",
    "stock solution dilution",
    "how to dilute a solution",
    "tenfold serial dilution",
    "ppm dilution calculator",
    "working solution calculator",
  ],
  icon: Pipette,
  related: [
    "molarity-calculator",
    "acid-dilution-calculator",
    "concentration-converter",
    "normality-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
