import { Blend } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "beer-lambert-calculator",
  name: "Beer-Lambert Law Calculator",
  seoTitle: "Beer-Lambert Law Calculator: Absorbance to Concentration",
  description:
    "Find concentration, molar absorptivity or absorbance with A = \u03b5cl. Reads percent transmittance and A(1%, 1 cm), and counts blank and dilution.",
  tagline: "Absorbance to concentration and back, also from % transmittance.",
  category: "chemistry",
  group: "titration-and-instruments",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "beer lambert law calculator",
    "absorbance to concentration",
    "molar absorptivity calculator",
    "transmittance to absorbance",
    "extinction coefficient calculator",
    "a1% 1cm calculator",
    "uv vis concentration calculator",
    "absorbance calculator",
    "specific absorbance",
  ],
  icon: Blend,
  related: [
    "calibration-curve-calculator",
    "concentration-converter",
    "dilution-calculator",
    "molar-mass-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
