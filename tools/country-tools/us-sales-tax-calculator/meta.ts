import { ShoppingCart } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "us-sales-tax-calculator",
  name: "US Sales Tax Calculator",
  seoTitle: "Sales Tax Calculator: All 50 States, Add or Remove",
  description:
    "Add sales tax to a price or take it back out, for any US state and Washington, DC. Opens with the average local rate, which you can change to your city's.",
  tagline: "Add or remove sales tax for any state, with your own local rate.",
  category: "country-tools",
  group: "united-states",
  audiences: ["small-business", "finance"],
  keywords: [
    "sales tax calculator",
    "reverse sales tax calculator",
    "sales tax by state",
    "texas sales tax calculator",
    "california sales tax calculator",
    "florida sales tax calculator",
    "new york sales tax calculator",
    "price before tax calculator",
    "states without sales tax",
  ],
  icon: ShoppingCart,
  related: [
    "discount-calculator",
    "margin-calculator",
    "invoice-generator",
    "canada-sales-tax-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "US",
});
