import { Flame } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "energy-converter",
  name: "Energy Converter",
  seoTitle: "Energy Converter: Calories to kJ, kWh to Joules and BTU",
  description:
    "Convert food calories to kilojoules, electricity units (kWh) to joules, and BTU to kJ or kWh. Clear about which calorie is which. In your browser.",
  tagline:
    "Convert calories, kilojoules, kWh and BTU without mixing up calories.",
  category: "converters",
  group: "science",
  audiences: ["students", "educators", "oil-and-gas-teams"],
  keywords: [
    "energy converter",
    "kcal to kj",
    "kj to calories",
    "kwh to joules",
    "joules to calories",
    "btu to kwh",
    "kwh to btu",
    "electricity unit to joule",
    "therm to kwh",
  ],
  icon: Flame,
  related: ["power-converter", "pressure-converter", "temperature-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
