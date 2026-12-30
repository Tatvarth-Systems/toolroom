import { Beaker } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "acid-dilution-calculator",
  name: "Acid Dilution Calculator",
  seoTitle: "Acid Dilution Calculator: 0.1 N HCl from 37% and More",
  description:
    "Dilute concentrated HCl, sulfuric, nitric or acetic acid, ammonia or lye. Get the mL to take from the bottle for any N, M or percent.",
  tagline: "How many mL to take from a 37% HCl or 98% sulfuric acid bottle.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students"],
  keywords: [
    "acid dilution calculator",
    "0.1 n hcl preparation",
    "1 n hcl from 37 percent",
    "0.1 n h2so4 preparation",
    "concentrated acid molarity",
    "sulphuric acid dilution calculator",
    "percent and density to molarity",
    "molarity of 37% hcl",
    "caustic lye dilution",
  ],
  icon: Beaker,
  related: [
    "dilution-calculator",
    "normality-calculator",
    "molarity-calculator",
    "concentration-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
