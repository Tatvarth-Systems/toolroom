import { Blend } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "epoxy-hardener-ratio-calculator",
  name: "Epoxy Hardener Ratio Calculator",
  seoTitle: "Epoxy Ratio Calculator: phr from EEW and AHEW",
  description:
    "How much hardener does your epoxy need? Get the parts for 100 of resin from EEW and AHEW, also for blends with fillers, with batch weights and volumes.",
  tagline: "Resin to hardener by weight or volume, fillers included.",
  category: "chemistry",
  group: "oils-resins-and-fuels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "epoxy hardener ratio calculator",
    "eew ahew calculation",
    "phr calculation epoxy",
    "epoxy resin mixing ratio by weight",
    "epoxide equivalent weight calculator",
    "amine hydrogen equivalent weight",
    "epoxy value to eew",
    "eew of a blend",
    "epoxy volume ratio from weight ratio",
  ],
  icon: Blend,
  related: [
    "hydroxyl-value-calculator",
    "molar-mass-calculator",
    "acid-value-calculator",
    "stoichiometry-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
