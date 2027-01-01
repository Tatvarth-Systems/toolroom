import { Footprints } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "shoe-size-converter",
  name: "Shoe Size Converter",
  seoTitle: "Shoe Size Converter: US, UK, EU and Foot Length in cm",
  description:
    "Convert women's, men's and children's shoe sizes between US, UK, EU and Japan, or find your size from your foot length in cm or inches.",
  tagline: "Convert US, UK and EU shoe sizes, or measure your foot.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "shoe size converter",
    "us to eu shoe size",
    "uk to us shoe size",
    "eu to us shoe size",
    "foot length to shoe size",
    "shoe size in cm",
    "kids shoe size chart",
    "womens shoe size conversion",
    "shoe size chart",
  ],
  icon: Footprints,
  related: ["clothing-size-converter", "length-converter"],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
