import { Percent } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "percentage-calculator",
  name: "Percentage Calculator",
  seoTitle: "Percentage Calculator: Increase, Decrease, Reverse and More",
  description:
    "Find a percentage of a number, a percentage increase or decrease, or the value before a change, with each step shown. Free, in your browser.",
  tagline: "Answer any percentage question and see how it was worked out.",
  category: "calculators",
  group: "math",
  audiences: ["students", "small-business", "finance", "educators"],
  keywords: [
    "percentage calculator",
    "percentage increase calculator",
    "percentage decrease",
    "percent of a number",
    "percentage change",
    "reverse percentage calculator",
    "marks percentage calculator",
    "what percent of",
    "percentage difference",
  ],
  icon: Percent,
  related: ["fraction-calculator", "ratio-calculator", "margin-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
