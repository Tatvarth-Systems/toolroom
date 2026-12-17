import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "break-even-calculator",
  name: "Break-even Calculator",
  seoTitle: "Break-even Calculator: Units, Sales and Daily Target",
  description:
    "Find how many units you must sell each month, and each day, to cover your costs. With a live chart and a profit target. Free and private in your browser.",
  tagline: "See how many sales cover your costs, per month and per day.",
  category: "business",
  group: "pricing",
  audiences: ["small-business", "finance", "students"],
  keywords: [
    "break even calculator",
    "break even point calculator",
    "break even analysis",
    "contribution margin calculator",
    "break even point formula",
    "fixed cost variable cost calculator",
    "how many units to sell to make a profit",
    "sales target calculator",
  ],
  icon: Scale,
  related: [
    "margin-calculator",
    "discount-impact-calculator",
    "cash-runway-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
