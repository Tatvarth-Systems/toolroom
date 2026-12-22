import { ListX } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-duplicate-lines",
  name: "Remove Duplicate Lines",
  seoTitle: "Remove Duplicate Lines: Dedupe a List and Find Repeats",
  description:
    "Remove duplicate lines from any list, keep the first or last copy, or show only unique or repeated lines with counts. Free, private, in your browser.",
  tagline: "Remove repeated lines from a list and see which ones repeated.",
  category: "text",
  group: "compare-and-sort",
  audiences: [
    "marketers",
    "data-analysts",
    "developers",
    "small-business",
    "educators",
  ],
  keywords: [
    "remove duplicate lines",
    "remove duplicates from list",
    "dedupe list",
    "delete duplicate lines",
    "find duplicate lines",
    "unique lines",
    "remove duplicate emails",
    "duplicate line remover",
  ],
  icon: ListX,
  related: ["sort-lines", "compare-two-lists", "remove-duplicate-rows"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
