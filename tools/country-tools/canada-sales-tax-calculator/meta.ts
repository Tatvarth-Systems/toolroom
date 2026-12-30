import { Leaf } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "canada-sales-tax-calculator",
  name: "Canada Sales Tax Calculator",
  seoTitle: "Canada Sales Tax Calculator: GST, HST, PST and QST",
  description:
    "Add or remove GST, HST, PST, RST and QST for any Canadian province or territory, with each tax shown on its own line. Free, quick and private.",
  tagline: "Add or remove GST, HST, PST or QST for any province or territory.",
  category: "country-tools",
  group: "canada-australia-uae",
  audiences: ["small-business", "finance"],
  keywords: [
    "canada sales tax calculator",
    "gst hst calculator",
    "hst calculator ontario",
    "reverse gst hst calculator",
    "pst calculator bc",
    "qst gst calculator quebec",
    "gst calculator alberta",
    "nova scotia hst 14%",
  ],
  icon: Leaf,
  related: [
    "canada-take-home-pay-calculator",
    "margin-calculator",
    "discount-impact-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "CA",
});
