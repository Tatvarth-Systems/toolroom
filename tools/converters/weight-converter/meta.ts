import { Weight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "weight-converter",
  name: "Weight Converter",
  seoTitle: "Weight Converter: kg to lbs, Grams to Ounces, Stone, Tola",
  description:
    "Convert kg to pounds, grams to ounces, stone to kg, tola to grams and more. Reads weights like 7 lb 6 oz and works privately in your browser.",
  tagline: "Convert kg, pounds, ounces, stone, quintals and tola in one go.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business", "educators", "lab-teams"],
  keywords: [
    "weight converter",
    "kg to lbs",
    "lbs to kg",
    "grams to ounces",
    "ounces to grams",
    "stone to kg",
    "tola to grams",
    "quintal to kg",
    "mass converter",
    "carat to grams",
  ],
  icon: Weight,
  related: ["volume-converter", "length-converter", "temperature-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
