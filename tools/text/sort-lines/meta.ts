import { ArrowDownAZ } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sort-lines",
  name: "Sort Lines",
  seoTitle: "Sort Lines Online: Alphabetical, Numeric, Length or Shuffle",
  description:
    "Sort lines A to Z, by the number in each line, by length or at random, and remove blank and duplicate lines. Free, private and in your browser.",
  tagline: "Put any list in order: A to Z, by number, by length or shuffled.",
  category: "text",
  group: "compare-and-sort",
  audiences: [
    "students",
    "educators",
    "data-analysts",
    "developers",
    "small-business",
  ],
  keywords: [
    "sort lines",
    "sort list alphabetically",
    "alphabetical order tool",
    "sort lines online",
    "sort numbers in order",
    "sort by length",
    "shuffle list",
    "randomize lines",
    "reverse list order",
  ],
  icon: ArrowDownAZ,
  related: ["remove-duplicate-lines", "compare-two-lists", "line-counter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
