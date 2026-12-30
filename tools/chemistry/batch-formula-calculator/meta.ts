import { Factory } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "batch-formula-calculator",
  name: "Batch Formula Calculator",
  seoTitle: "Batch Formula Calculator: Scale Up, Purity and Cost",
  description:
    "Scale a formula in % or parts to any batch size. Corrects each ingredient for its purity, fills up with water or solvent, and adds up the cost per kg.",
  tagline: "Scale a recipe, correct for purity and see the cost.",
  category: "chemistry",
  group: "pharma-and-production",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "batch size calculator",
    "formulation scale up calculator",
    "batch formula calculation",
    "raw material calculation for production",
    "purity correction formula",
    "chemical formulation cost calculator",
    "percent formula to kg",
    "detergent batch calculation",
    "active matter calculation",
  ],
  icon: Factory,
  related: [
    "dilution-calculator",
    "epoxy-hardener-ratio-calculator",
    "concentration-converter",
    "saponification-value-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
