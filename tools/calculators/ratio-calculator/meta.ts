import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ratio-calculator",
  name: "Ratio Calculator",
  seoTitle: "Ratio Calculator: Simplify, Share an Amount or Solve for X",
  description:
    "Simplify a ratio, split an amount in a ratio such as 3:4:1, or find the missing number in a proportion. Steps shown, all in your browser.",
  tagline: "Simplify ratios, split amounts and find the missing number.",
  category: "calculators",
  group: "math",
  audiences: ["students", "educators", "small-business"],
  keywords: [
    "ratio calculator",
    "simplify ratio",
    "ratio simplifier",
    "divide amount in ratio",
    "proportion calculator",
    "solve proportion",
    "profit sharing ratio",
    "missing number in ratio",
    "cement sand ratio",
  ],
  icon: Scale,
  related: [
    "fraction-calculator",
    "percentage-calculator",
    "hcf-lcm-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
