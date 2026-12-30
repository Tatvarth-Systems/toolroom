import { Shirt } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "clothing-size-converter",
  name: "Clothing Size Converter",
  seoTitle: "Clothing Size Converter: US, UK, EU, Italy and Japan",
  description:
    "Convert dress, suit, shirt and trouser sizes between the US, UK, Europe, Italy and Japan, or find your size from bust, waist and hip measurements.",
  tagline: "Convert clothes sizes between countries, or from measurements.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "clothing size converter",
    "dress size converter",
    "us to uk dress size",
    "eu to us size",
    "women size conversion chart",
    "mens suit size conversion",
    "shirt collar size cm to inches",
    "size chart cm",
    "italian size conversion",
  ],
  icon: Shirt,
  related: ["shoe-size-converter", "length-converter"],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
