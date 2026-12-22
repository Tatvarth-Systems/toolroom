import { Fuel } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fuel-economy-converter",
  name: "Fuel Economy Converter",
  seoTitle: "Mileage Converter: km/l to MPG and L/100 km",
  description:
    "Convert mileage between km/l, L/100 km, US mpg and UK mpg, and see why the numbers run in opposite directions. Free, in your browser.",
  tagline: "Compare mileage in km/l, L/100 km and US or UK miles per gallon.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "mileage converter",
    "kmpl to mpg",
    "mpg to kmpl",
    "l/100km to km/l",
    "mpg to l/100km",
    "fuel economy converter",
    "us mpg to uk mpg",
    "fuel consumption converter",
  ],
  icon: Fuel,
  related: ["speed-converter", "volume-converter", "length-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
