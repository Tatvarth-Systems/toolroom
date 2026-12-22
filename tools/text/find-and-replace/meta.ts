import { ReplaceAll } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "find-and-replace",
  name: "Find and Replace",
  seoTitle: "Find and Replace Text Online: Multiple Rules and Regex",
  description:
    "Find and replace words in any text, with several rules at once, whole-word and case options, line breaks and regular expressions. Free, in your browser.",
  tagline: "Replace words, symbols or line breaks across a whole text at once.",
  category: "text",
  group: "compare-and-sort",
  audiences: [
    "writers",
    "marketers",
    "developers",
    "data-analysts",
    "students",
  ],
  keywords: [
    "find and replace",
    "find and replace text online",
    "replace text",
    "replace words in text",
    "bulk find and replace",
    "replace line breaks with commas",
    "regex replace online",
    "search and replace",
  ],
  icon: ReplaceAll,
  related: ["regex-tester", "text-cleaner", "remove-line-breaks"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
