import { Weight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "molar-mass-calculator",
  name: "Molar Mass Calculator",
  seoTitle: "Molar Mass Calculator: Molecular Weight from a Formula",
  description:
    "Get the molar mass and percent composition of any formula, with hydrates and brackets, and turn grams into moles. Works in your browser.",
  tagline: "Type a formula and get its molecular weight, element by element.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "molar mass calculator",
    "molecular weight calculator",
    "formula weight calculator",
    "grams to moles calculator",
    "moles to grams",
    "percent composition calculator",
    "molar mass of hydrate",
    "molecular mass from formula",
    "gram molecular weight",
    "elemental composition",
  ],
  icon: Weight,
  related: [
    "stoichiometry-calculator",
    "molarity-calculator",
    "chemical-equation-balancer",
    "periodic-table",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
