import { Zap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "power-converter",
  name: "Power Converter",
  seoTitle: "Power Converter: HP to kW, Watts, PS and AC Tons",
  description:
    "Convert horsepower to kW, PS to hp, watts to BTU per hour and AC tons to kW, and see the electricity units used. Runs in your browser.",
  tagline: "Convert hp, kW, PS, BTU per hour and AC tons.",
  category: "converters",
  group: "science",
  audiences: ["students", "small-business"],
  keywords: [
    "power converter",
    "hp to kw",
    "kw to hp",
    "hp to watts",
    "ps to hp",
    "bhp to kw",
    "ton to kw",
    "btu to ton",
    "1.5 ton ac in btu",
    "watts to btu",
  ],
  icon: Zap,
  related: ["energy-converter", "pressure-converter", "speed-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
