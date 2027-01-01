import { CircleGauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pressure-converter",
  name: "Pressure Converter",
  seoTitle: "Pressure Converter: psi to bar, kPa, mmHg and kg/cm²",
  description:
    "Convert psi to bar, kPa, kg/cm², mmHg, atm and more, for tyres, weather, blood pressure and lab work. Quick and private in your browser.",
  tagline:
    "Convert psi, bar, kPa, kg/cm² and mmHg for tyres, weather or the lab.",
  category: "converters",
  group: "science",
  audiences: ["students", "educators", "lab-teams", "oil-and-gas-teams"],
  keywords: [
    "pressure converter",
    "psi to bar",
    "bar to psi",
    "psi to kpa",
    "kpa to psi",
    "mmhg to kpa",
    "kg/cm2 to psi",
    "bar to pascal",
    "tyre pressure converter",
    "hpa to inhg",
  ],
  icon: CircleGauge,
  related: ["power-converter", "energy-converter", "temperature-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
