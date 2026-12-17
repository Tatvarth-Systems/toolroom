import { Percent } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "margin-calculator",
  name: "Margin Calculator",
  seoTitle: "Profit Margin Calculator with Markup and GST",
  description:
    "Work out profit margin, markup and selling price in rupees, with GST taken out correctly. Shows every step. Free and private in your browser.",
  tagline: "Find your margin, markup or selling price, with GST handled.",
  category: "business",
  group: "pricing",
  audiences: ["small-business", "finance", "marketers"],
  keywords: [
    "margin calculator",
    "profit margin calculator",
    "markup calculator",
    "selling price calculator",
    "margin vs markup",
    "gross margin calculator",
    "margin calculator with gst",
    "profit percentage calculator",
    "cost price selling price calculator",
  ],
  icon: Percent,
  related: [
    "discount-impact-calculator",
    "break-even-calculator",
    "online-seller-profit-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
  featured: true,
});
