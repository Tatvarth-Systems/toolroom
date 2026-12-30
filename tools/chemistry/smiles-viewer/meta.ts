import { Waypoints } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "smiles-viewer",
  name: "SMILES Viewer",
  seoTitle: "SMILES to Structure: Viewer with PNG, SVG and MOL",
  description:
    "Turn SMILES into structures. Paste one or up to 24 with names, see formula and molar mass, and save each picture as PNG, SVG or a MOL file.",
  tagline: "Paste SMILES and see the molecules.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "smiles to structure",
    "smiles to image",
    "smiles visualizer",
    "smiles to mol file",
    "smiles to molecular formula",
    "smiles to png",
    "draw molecule from smiles",
    "canonical smiles viewer",
    "smiles string converter",
  ],
  icon: Waypoints,
  related: [
    "chemical-structure-drawer",
    "molar-mass-calculator",
    "cas-number-validator",
    "stoichiometry-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
