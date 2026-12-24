import { CaseSensitive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "character-counter",
  name: "Character Counter",
  seoTitle: "Character Counter: Count Characters With and Without Spaces",
  description:
    "Count characters with and without spaces, letters, emoji and bytes as you type, and check text against X, Instagram, Google and ad limits. Runs in your browser.",
  tagline:
    "Count characters and check your text against post, title and ad limits.",
  category: "text",
  group: "counters",
  audiences: ["marketers", "writers", "students", "developers"],
  keywords: [
    "character counter",
    "character count",
    "letter counter",
    "count characters with spaces",
    "characters without spaces",
    "meta description length checker",
    "twitter character counter",
    "instagram caption character count",
    "google ads character counter",
  ],
  icon: CaseSensitive,
  related: [
    "social-post-character-counter",
    "word-counter",
    "sms-character-counter",
    "unicode-inspector",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
