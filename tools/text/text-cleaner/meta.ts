import { BrushCleaning } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-cleaner",
  name: "Text Cleaner",
  seoTitle: "Text Cleaner: Remove Markdown, Emoji and Hidden Characters",
  description:
    "Clean pasted text in one pass: remove hidden characters, Markdown symbols, emoji and curly quotes, and tidy spaces. Free, private, in your browser.",
  tagline:
    "Strip hidden characters, Markdown, emoji and stray formatting in one pass.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["writers", "marketers", "students", "developers"],
  keywords: [
    "text cleaner",
    "clean text online",
    "plain text converter",
    "remove formatting from text",
    "remove markdown from chatgpt text",
    "remove asterisks from text",
    "remove emoji from text",
    "remove accents",
    "straight quotes converter",
  ],
  icon: BrushCleaning,
  related: [
    "fancy-text-remover",
    "unicode-inspector",
    "remove-extra-spaces",
    "remove-line-breaks",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
