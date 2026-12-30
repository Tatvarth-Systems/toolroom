import { TestTubeDiagonal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "normality-calculator",
  name: "Normality Calculator",
  seoTitle: "Normality Calculator: Grams for N/10 and Other Solutions",
  description:
    "Find the grams for 0.1 N dichromate, permanganate, thiosulfate, oxalic acid and more, with the equivalent weight. Converts N to M too.",
  tagline:
    "Weigh the right amount for an N/10 solution, with the right equivalent weight.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "normality calculator",
    "equivalent weight calculator",
    "normality to molarity",
    "molarity to normality",
    "0.1 n k2cr2o7 preparation",
    "0.1 n kmno4 preparation",
    "n/10 solution preparation",
    "0.1 n sodium thiosulphate preparation",
    "n factor calculator",
  ],
  icon: TestTubeDiagonal,
  related: [
    "molarity-calculator",
    "acid-dilution-calculator",
    "molar-mass-calculator",
    "chemical-equation-balancer",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
