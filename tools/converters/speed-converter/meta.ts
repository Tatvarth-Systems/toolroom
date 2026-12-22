import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "speed-converter",
  name: "Speed Converter",
  seoTitle: "Speed Converter: km/h to mph, m/s to km/h and Knots",
  description:
    "Convert km/h to mph, m/s to km/h, knots and ft/s, and see the running pace and time for 100 km at that speed. Free and private in your browser.",
  tagline: "Convert km/h, mph, m/s and knots, with pace and travel time.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "educators"],
  keywords: [
    "speed converter",
    "kmh to mph",
    "mph to kmh",
    "m/s to km/h",
    "km/h to m/s",
    "knots to km/h",
    "knots to mph",
    "speed to pace",
    "mph to minutes per mile",
  ],
  icon: Gauge,
  related: ["length-converter", "temperature-converter", "area-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
