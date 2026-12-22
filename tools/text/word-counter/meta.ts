import { LetterText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "word-counter",
  name: "Word Counter",
  seoTitle: "Word Counter: Count Words, Characters and Reading Time",
  description:
    "Free word counter that shows words, characters, sentences, paragraphs and reading time as you type. Runs in your browser, so your text stays private.",
  tagline:
    "Count words, characters and sentences as you type, with reading time.",
  category: "text",
  group: "counters",
  audiences: ["writers", "students", "educators", "marketers"],
  keywords: [
    "word counter",
    "character counter",
    "word count",
    "letter counter",
    "sentence counter",
    "reading time calculator",
    "essay word count",
  ],
  icon: LetterText,
  related: [
    "character-counter",
    "readability-checker",
    "word-frequency-counter",
  ],
  addedAt: "2026-12-12",
  updatedAt: "2026-12-22",
  status: "stable",
  featured: true,
});
