import { ReceiptText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "split-bill-calculator",
  name: "Split Bill Calculator",
  seoTitle: "Split Bill Calculator with Tip, Tax and Shared Dishes",
  description:
    "Split a restaurant bill equally or by what each person ate. Tax, service charge, discounts and tip are shared fairly, and the shares always add up.",
  tagline:
    "Split a restaurant bill fairly, equally or by what each person had.",
  category: "calculators",
  group: "everyday",
  audiences: ["students"],
  keywords: [
    "split bill calculator",
    "tip calculator",
    "bill splitter",
    "restaurant bill calculator",
    "split bill by item",
    "tip per person",
    "divide bill with tax",
    "dutch pay calculator",
  ],
  icon: ReceiptText,
  related: [
    "group-expense-calculator",
    "percentage-calculator",
    "discount-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
