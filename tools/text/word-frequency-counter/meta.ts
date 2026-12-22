import { ChartColumnBig } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "word-frequency-counter",
  name: "Word Frequency Counter",
  seoTitle: "Word Frequency Counter and Keyword Density Checker",
  description:
    "Count how often each word or 2- and 3-word phrase appears, with keyword density, and download the list as CSV. Free and private in your browser.",
  tagline: "See which words and phrases you use most, with keyword density.",
  category: "text",
  group: "counters",
  audiences: ["writers", "marketers", "students", "educators"],
  keywords: [
    "word frequency counter",
    "keyword density checker",
    "word frequency",
    "most used words",
    "repeated words finder",
    "phrase frequency",
    "keyword counter",
    "ngram counter",
  ],
  icon: ChartColumnBig,
  related: ["word-counter", "readability-checker", "character-counter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
