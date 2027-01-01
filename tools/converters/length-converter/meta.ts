import { Ruler } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "length-converter",
  name: "Length Converter",
  seoTitle: "Length Converter: cm to Inches, Feet to Metres, km to Miles",
  description:
    "Convert cm to inches, feet to metres, km to miles and more. Type a height like 5 ft 8 in and see every unit at once. Runs in your browser.",
  tagline:
    "Convert cm, inches, feet, metres and miles, or type a height like 5 ft 8 in.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "educators", "designers"],
  keywords: [
    "length converter",
    "cm to inches",
    "inches to cm",
    "feet to cm",
    "feet to meters",
    "meters to feet",
    "km to miles",
    "miles to km",
    "height converter",
    "mm to inches",
  ],
  icon: Ruler,
  related: [
    "shoe-size-converter",
    "clothing-size-converter",
    "area-converter",
    "weight-converter",
    "speed-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
