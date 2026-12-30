import { Droplets } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "water-hardness-calculator",
  name: "Water Hardness Calculator",
  seoTitle: "Water Hardness Calculator: ppm, \u00b0dH, gpg and EDTA Titration",
  description:
    "Work out water hardness from calcium and magnesium or an EDTA titration. See it in ppm, \u00b0dH, \u00b0fH, \u00b0e and grains, with temporary and permanent parts.",
  tagline: "Total hardness from a lab report or a titration, in every unit.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "water hardness calculator",
    "total hardness formula",
    "edta titration hardness calculation",
    "ppm to dh converter",
    "grains per gallon to ppm",
    "calcium hardness calculator",
    "temporary and permanent hardness",
    "hardness as caco3 calculator",
    "ca mg to hardness",
  ],
  icon: Droplets,
  related: [
    "langelier-index-calculator",
    "water-analysis-checker",
    "titration-calculator",
    "drinking-water-standards-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
