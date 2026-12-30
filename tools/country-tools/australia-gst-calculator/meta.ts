import { Sun } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "australia-gst-calculator",
  name: "Australia GST Calculator",
  seoTitle: "Australia GST Calculator: Add 10% or Divide by 11",
  description:
    "Add 10% GST, or take one-eleventh out of a price, in Australian dollars. Keeps GST-free items apart and says if you need a tax invoice. Free.",
  tagline:
    "Add 10% GST or find the GST in a price, with GST-free items kept apart.",
  category: "country-tools",
  group: "canada-australia-uae",
  audiences: ["small-business", "finance"],
  keywords: [
    "gst calculator australia",
    "add gst calculator australia",
    "remove gst australia",
    "divide by 11 gst",
    "gst inclusive calculator aud",
    "reverse gst calculator australia",
    "tax invoice $82.50",
    "gst free items calculator",
  ],
  icon: Sun,
  related: [
    "australia-take-home-pay-calculator",
    "abn-validator",
    "margin-calculator",
    "quotation-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "AU",
});
