import { FlaskRound } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "molarity-calculator",
  name: "Molarity Calculator",
  seoTitle: "Molarity Calculator: Grams to Weigh for a Solution",
  description:
    "Work out how many grams to weigh for a molar solution, or find the molarity or volume. Handles hydrates and purity, with steps to follow.",
  tagline:
    "Grams to weigh, molarity or volume, with purity and water of hydration counted.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "molarity calculator",
    "how to make a molar solution",
    "grams to molarity",
    "molar solution preparation",
    "mass from molarity and volume",
    "1 M solution calculator",
    "mol per litre calculator",
    "solution preparation calculator",
    "molarity with purity",
  ],
  icon: FlaskRound,
  related: [
    "molar-mass-calculator",
    "dilution-calculator",
    "normality-calculator",
    "concentration-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
