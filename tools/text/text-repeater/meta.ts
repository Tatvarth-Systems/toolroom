import { Repeat } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-repeater",
  name: "Text Repeater",
  seoTitle: "Text Repeater: Repeat Text Many Times or to a Length",
  description:
    "Repeat a word, a line or a paragraph any number of times, or to an exact number of characters, with your choice of separator. Free, in your browser.",
  tagline: "Repeat text many times, or up to an exact number of characters.",
  category: "text",
  group: "generators",
  audiences: ["developers", "designers", "students"],
  keywords: [
    "text repeater",
    "repeat text",
    "repeat text online",
    "word repeater",
    "repeat text n times",
    "generate long text",
    "text multiplier",
  ],
  icon: Repeat,
  related: [
    "lorem-ipsum-generator",
    "character-counter",
    "add-prefix-and-suffix",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
