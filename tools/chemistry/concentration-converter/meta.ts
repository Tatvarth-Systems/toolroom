import { ArrowLeftRight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "concentration-converter",
  name: "Concentration Converter",
  seoTitle: "Concentration Converter: ppm, mg/L, %, Molarity, N",
  description:
    "Convert between ppm, mg/L, percent w/v and w/w, molarity, normality, molality and mole fraction. Counts the density and the molar mass.",
  tagline: "Turn ppm, mg/L, percent, molarity and normality into each other.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "concentration converter",
    "ppm to mg/l",
    "mg/l to molarity",
    "percent to molarity",
    "ppm to percent",
    "w/v to w/w",
    "molality to molarity",
    "mg/l to meq/l",
    "ppm to molarity calculator",
    "ppb to ppm",
  ],
  icon: ArrowLeftRight,
  related: [
    "molarity-calculator",
    "dilution-calculator",
    "molar-mass-calculator",
    "acid-dilution-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
