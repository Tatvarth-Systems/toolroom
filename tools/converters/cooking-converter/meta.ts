import { CookingPot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cooking-converter",
  name: "Cooking Converter",
  seoTitle: "Cups to Grams Converter for Flour, Sugar, Butter and More",
  description:
    "Convert cups, tablespoons and teaspoons to grams for flour, sugar, butter, rice and more, with US or metric cups. Works privately in your browser.",
  tagline: "Turn cups and spoons into grams, ingredient by ingredient.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "educators"],
  keywords: [
    "cups to grams",
    "grams to cups",
    "cooking converter",
    "cup to gram flour",
    "tablespoon to grams",
    "1 cup sugar in grams",
    "butter cups to grams",
    "recipe converter",
    "baking conversion chart",
  ],
  icon: CookingPot,
  related: [
    "recipe-scaler",
    "volume-converter",
    "weight-converter",
    "temperature-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
