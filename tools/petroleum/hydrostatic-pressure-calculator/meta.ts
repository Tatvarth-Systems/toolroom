import { ArrowDownToLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hydrostatic-pressure-calculator",
  name: "Hydrostatic Pressure Calculator",
  seoTitle: "Hydrostatic Pressure Calculator: Mud Weight, Gradient, ECD",
  description:
    "Work out the pressure of a mud column at depth, the mud weight for a formation pressure with barite to add, and ECD. In g/cc and metres or ppg and feet.",
  tagline: "Pressure at depth, mud weight for a pressure, and ECD.",
  category: "petroleum",
  group: "wells",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "hydrostatic pressure calculator",
    "mud weight calculator",
    "mud gradient calculator",
    "ecd calculator drilling",
    "barite calculation formula",
    "ppg to psi per foot",
    "mud weight sg to ppg",
    "drilling hydrostatic pressure formula",
    "bottom hole pressure mud",
    "equivalent circulating density",
  ],
  icon: ArrowDownToLine,
  related: [
    "annular-volume-calculator",
    "pressure-converter",
    "decline-curve-calculator",
    "fuel-density-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
