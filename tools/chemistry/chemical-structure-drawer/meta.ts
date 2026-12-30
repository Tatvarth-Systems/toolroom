import { Hexagon } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chemical-structure-drawer",
  name: "Chemical Structure Drawer",
  seoTitle: "Chemical Structure Drawer Online: Free, SVG and PNG",
  description:
    "Draw molecules in your browser and save them as PNG, SVG or a MOL file. See formula, molar mass and SMILES as you draw, with no account or upload.",
  tagline: "Draw a molecule and save it as picture, SMILES or MOL file.",
  category: "chemistry",
  group: "formulas-and-structures",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "draw chemical structure online",
    "molecule drawing tool",
    "structural formula maker",
    "skeletal formula drawer",
    "draw organic structures free",
    "chemical structure to smiles",
    "mol file editor",
    "chemistry drawing software free",
    "draw benzene ring",
  ],
  icon: Hexagon,
  related: [
    "smiles-viewer",
    "molar-mass-calculator",
    "periodic-table",
    "chemical-equation-balancer",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
