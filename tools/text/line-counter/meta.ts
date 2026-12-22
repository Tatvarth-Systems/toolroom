import { ListOrdered } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "line-counter",
  name: "Line Counter",
  seoTitle: "Line Counter: Count Lines, Blank Lines and Duplicates",
  description:
    "Count the lines in any text or list, with blank, unique and repeated lines and the longest line. Paste or open a file; it all runs in your browser.",
  tagline: "Count lines, blank lines and repeats in any list or file.",
  category: "text",
  group: "counters",
  audiences: ["data-analysts", "developers", "marketers"],
  keywords: [
    "line counter",
    "count lines",
    "count lines in text",
    "how many lines",
    "count blank lines",
    "count unique lines",
    "count rows in list",
    "online line count",
  ],
  icon: ListOrdered,
  related: ["character-counter", "word-counter", "remove-duplicate-rows"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
