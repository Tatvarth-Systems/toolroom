import { ScissorsLineDashed } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-splitter",
  name: "Text Splitter",
  seoTitle: "Text Splitter: Split Long Text into Equal Parts",
  description:
    "Split long text into parts that fit an X or Threads post, an SMS or any limit, numbered 1/3, 2/3. Or split by words, lines or sentences. In your browser.",
  tagline:
    "Cut long text into numbered parts that fit a post, an SMS or any limit.",
  category: "text",
  group: "lines-and-lists",
  audiences: ["marketers", "writers", "developers", "students"],
  keywords: [
    "text splitter",
    "split text into chunks",
    "split long text",
    "divide text into parts",
    "split text by characters",
    "split text by words",
    "chunk text for chatgpt",
  ],
  icon: ScissorsLineDashed,
  related: [
    "thread-splitter",
    "character-counter",
    "sms-character-counter",
    "text-wrapper",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
