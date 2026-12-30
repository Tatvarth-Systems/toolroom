import { Beaker } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "volume-converter",
  name: "Volume Converter",
  seoTitle: "Volume Converter: Litres to Gallons, ml to oz, Cups to ml",
  description:
    "Convert litres to gallons, ml to fluid ounces, cups to ml and cubic feet to litres, with US and UK measures kept apart. Works in your browser.",
  tagline:
    "Convert litres, gallons, cups and fluid ounces, US and UK shown separately.",
  category: "converters",
  group: "everyday",
  audiences: [
    "students",
    "educators",
    "small-business",
    "lab-teams",
    "oil-and-gas-teams",
  ],
  keywords: [
    "volume converter",
    "liters to gallons",
    "gallons to liters",
    "ml to oz",
    "oz to ml",
    "cups to ml",
    "cubic feet to liters",
    "us gallon vs uk gallon",
    "pint to ml",
  ],
  icon: Beaker,
  related: [
    "concrete-calculator",
    "weight-converter",
    "area-converter",
    "temperature-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
