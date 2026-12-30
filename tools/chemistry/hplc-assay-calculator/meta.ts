import { Pill } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hplc-assay-calculator",
  name: "HPLC Assay Calculator",
  seoTitle: "HPLC Assay Calculator: Potency, % Label Claim, Dried Basis",
  description:
    "Work out an HPLC or GC assay by external standard for raw materials, tablets and liquids, with dilutions, potency, label claim and the dried basis.",
  tagline: "From peak areas to % assay, with every dilution shown.",
  category: "chemistry",
  group: "pharma-and-production",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "hplc assay calculation formula",
    "percent label claim calculation",
    "assay on dried basis formula",
    "external standard method calculation",
    "assay calculation for tablets",
    "potency calculation of api",
    "as is to anhydrous basis",
    "average weight assay calculation",
    "gc assay calculator",
  ],
  icon: Pill,
  related: [
    "system-suitability-calculator",
    "karl-fischer-calculator",
    "calibration-curve-calculator",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
