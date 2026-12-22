import { Hash } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "number-extractor",
  name: "Number Extractor",
  seoTitle: "Number Extractor: Extract and Add Up Numbers from Text",
  description:
    "Extract every number from text, including ₹1,25,000-style amounts, decimals and negatives, and see their sum, average, smallest and largest. In your browser.",
  tagline: "Pull every number out of text and add them up in one step.",
  category: "text",
  group: "extractors",
  audiences: ["finance", "data-analysts", "small-business", "students"],
  keywords: [
    "number extractor",
    "extract numbers from text",
    "get numbers from string",
    "sum numbers in text",
    "add up numbers in text",
    "extract amounts from text",
    "pull numbers out of text",
    "number finder",
  ],
  icon: Hash,
  related: ["amount-in-words", "sort-lines", "email-extractor"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
