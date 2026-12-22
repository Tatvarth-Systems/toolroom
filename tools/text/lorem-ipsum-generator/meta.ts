import { Pilcrow } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "lorem-ipsum-generator",
  name: "Lorem Ipsum Generator",
  seoTitle: "Lorem Ipsum Generator: Placeholder Text in Latin or Hindi",
  description:
    "Generate lorem ipsum placeholder text by paragraphs, sentences, words or list items, as plain text, HTML or Markdown. Hindi dummy text too. Free.",
  tagline:
    "Placeholder text by paragraphs, sentences or words, in Latin or Hindi.",
  category: "text",
  group: "generators",
  audiences: ["designers", "developers", "marketers", "writers"],
  keywords: [
    "lorem ipsum generator",
    "lorem ipsum",
    "placeholder text generator",
    "dummy text generator",
    "filler text",
    "lorem ipsum html",
    "hindi dummy text",
    "hindi lorem ipsum",
  ],
  icon: Pilcrow,
  related: ["text-repeater", "word-counter", "mock-data-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
