import { GitCompareArrows } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compare-two-lists",
  name: "Compare Two Lists",
  seoTitle: "Compare Two Lists: Find Matches and Differences Online",
  description:
    "Compare two lists to see items only in the first, only in the second, in both, or in either. Ignore case and spacing. Free and in your browser.",
  tagline: "See what two lists share and what each one is missing.",
  category: "text",
  group: "compare-and-sort",
  audiences: [
    "data-analysts",
    "marketers",
    "small-business",
    "developers",
    "educators",
  ],
  keywords: [
    "compare two lists",
    "list comparison tool",
    "find common items in two lists",
    "find differences between two lists",
    "compare lists online",
    "list intersection",
    "list difference",
    "missing items in list",
  ],
  icon: GitCompareArrows,
  related: ["remove-duplicate-lines", "csv-compare", "diff-checker"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
