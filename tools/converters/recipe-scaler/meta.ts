import { ChefHat } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "recipe-scaler",
  name: "Recipe Scaler",
  seoTitle: "Recipe Scaler: Halve, Double or Convert Any Recipe",
  description:
    "Paste a recipe's ingredients to halve, double or fit them to your pan, and switch between US cups and metric grams. Includes oven gas marks.",
  tagline: "Resize a recipe for more people, a different pan or other units.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "recipe scaler",
    "recipe multiplier",
    "double a recipe",
    "halve a recipe",
    "recipe converter cups to grams",
    "cake pan size converter",
    "adjust recipe servings",
    "gas mark conversion",
    "recipe calculator",
  ],
  icon: ChefHat,
  related: [
    "cooking-converter",
    "temperature-converter",
    "volume-converter",
    "weight-converter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
