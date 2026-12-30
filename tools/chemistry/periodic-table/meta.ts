import { TableProperties } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "periodic-table",
  name: "Periodic Table",
  seoTitle: "Interactive Periodic Table with Atomic Weights (IUPAC)",
  description:
    "Look up all 118 elements: IUPAC atomic weight, electrons, oxidation states, melting point, density and more. Works in your browser, also offline.",
  tagline: "All 118 elements with current atomic weights and key properties.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["students", "educators", "lab-teams"],
  keywords: [
    "periodic table",
    "interactive periodic table",
    "periodic table with atomic mass",
    "atomic weights iupac",
    "electronegativity chart",
    "electron configuration of elements",
    "oxidation states table",
    "melting point of metals",
    "density of elements",
    "element symbols",
  ],
  icon: TableProperties,
  related: [
    "molar-mass-calculator",
    "chemical-equation-balancer",
    "stoichiometry-calculator",
    "temperature-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
