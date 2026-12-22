import { Tag } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "discount-calculator",
  name: "Discount Calculator",
  seoTitle: "Discount Calculator for Stacked Offers and Coupons",
  description:
    "Stack sale discounts, coupons and bank offers in order, with limits such as up to ₹150, and see the price you pay. Or find the % off between two prices.",
  tagline: "See the real price after every offer, coupon and limit.",
  category: "calculators",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "discount calculator",
    "percent off calculator",
    "sale price calculator",
    "double discount calculator",
    "coupon calculator",
    "50% off plus 20% off",
    "discount percentage calculator",
    "mrp discount calculator",
  ],
  icon: Tag,
  related: [
    "percentage-calculator",
    "unit-price-calculator",
    "discount-impact-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
