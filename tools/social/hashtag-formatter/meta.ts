import { Hash } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hashtag-formatter",
  name: "Hashtag Formatter",
  seoTitle: "Hashtag Formatter: Make, Clean and Extract Hashtags",
  description:
    "Turn words into clean hashtags without repeats, or pull every hashtag and mention out of posts with counts and a CSV. Runs in your browser, no sign-up.",
  tagline: "Turn words into clean hashtags, or pull them out of posts.",
  category: "social",
  group: "writing",
  audiences: ["marketers", "small-business", "data-analysts"],
  keywords: [
    "hashtag formatter",
    "words to hashtags",
    "convert text to hashtags",
    "extract hashtags from text",
    "hashtag extractor",
    "mention extractor",
    "remove duplicate hashtags",
    "camelcase hashtags",
    "hashtag counter",
  ],
  icon: Hash,
  related: [
    "instagram-caption-formatter",
    "social-post-character-counter",
    "remove-duplicate-lines",
    "word-frequency-counter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
