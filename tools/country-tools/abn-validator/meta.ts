import { BadgeCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "abn-validator",
  name: "ABN Validator",
  seoTitle: "ABN Validator: Check an Australian Business Number",
  description:
    "Check an ABN's 11 digits with the official formula, or paste a whole supplier list and get a CSV. Works in your browser, so nothing is uploaded.",
  tagline: "Check one ABN or a whole supplier list, and find mistyped digits.",
  category: "country-tools",
  group: "canada-australia-uae",
  audiences: ["small-business", "finance", "developers", "data-analysts"],
  keywords: [
    "abn validator",
    "abn checker",
    "check abn number",
    "abn format check",
    "validate abn check digit",
    "bulk abn validator",
    "abn from acn",
    "australian business number check",
  ],
  icon: BadgeCheck,
  related: [
    "australia-gst-calculator",
    "gstin-validator",
    "quotation-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "AU",
});
