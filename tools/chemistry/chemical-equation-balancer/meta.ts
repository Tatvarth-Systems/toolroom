import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chemical-equation-balancer",
  name: "Chemical Equation Balancer",
  seoTitle: "Chemical Equation Balancer: Atoms and Charge Checked",
  description:
    "Balance chemical equations online, including redox, ionic and half reactions. See the atoms counted on both sides, right in your browser.",
  tagline: "Balance any reaction and see every atom counted on both sides.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["students", "educators", "lab-teams"],
  keywords: [
    "chemical equation balancer",
    "balance chemical equations",
    "balancing equations calculator",
    "redox equation balancer",
    "ionic equation balancer",
    "half reaction balancer",
    "balance equation online",
    "stoichiometric coefficients",
    "combustion equation",
  ],
  icon: Scale,
  related: [
    "stoichiometry-calculator",
    "molar-mass-calculator",
    "periodic-table",
    "fraction-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
