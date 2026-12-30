import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "stoichiometry-calculator",
  name: "Stoichiometry Calculator",
  seoTitle: "Stoichiometry Calculator: Limiting Reagent and Yield",
  description:
    "Find the limiting reagent, theoretical yield, leftovers and percent yield of a reaction, with purity counted in. Runs in your browser.",
  tagline:
    "See what runs out first, how much you should get and your real yield.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "stoichiometry calculator",
    "limiting reagent calculator",
    "limiting reactant calculator",
    "theoretical yield calculator",
    "percent yield calculator",
    "excess reagent calculator",
    "mass to mass stoichiometry",
    "reaction yield with purity",
    "mole ratio calculator",
  ],
  icon: Combine,
  related: [
    "chemical-equation-balancer",
    "molar-mass-calculator",
    "percentage-calculator",
    "periodic-table",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
