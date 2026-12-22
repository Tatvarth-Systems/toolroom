import { ShoppingBasket } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "unit-price-calculator",
  name: "Unit Price Calculator",
  seoTitle: "Unit Price Calculator: Compare Pack Sizes and Offers",
  description:
    "Compare packs of different sizes by price per kg, litre, piece or metre, including multi-buy offers, and see which is really cheaper. Works in the shop.",
  tagline: "Find out which pack is really the cheapest.",
  category: "calculators",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "unit price calculator",
    "price per kg calculator",
    "price comparison calculator",
    "cost per unit",
    "price per litre",
    "which is cheaper calculator",
    "grocery price calculator",
    "price per 100g",
  ],
  icon: ShoppingBasket,
  related: ["discount-calculator", "percentage-calculator", "weight-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
