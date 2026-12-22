import { Space } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-extra-spaces",
  name: "Remove Extra Spaces",
  seoTitle: "Remove Extra Spaces: Delete Double Spaces and Blank Lines",
  description:
    "Remove double spaces, tabs, trailing spaces and extra blank lines from any text in one step, keeping your paragraphs. Free and private in your browser.",
  tagline: "Delete double spaces, stray tabs and extra blank lines in one go.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["writers", "students", "data-analysts", "developers"],
  keywords: [
    "remove extra spaces",
    "remove double spaces",
    "whitespace remover",
    "remove spaces from text",
    "remove blank lines",
    "trim spaces",
    "remove tabs from text",
    "remove trailing spaces",
  ],
  icon: Space,
  related: ["remove-line-breaks", "text-cleaner", "line-counter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
