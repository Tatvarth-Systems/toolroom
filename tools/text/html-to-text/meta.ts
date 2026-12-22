import { CodeXml } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-to-text",
  name: "HTML to Text",
  seoTitle: "HTML to Text Converter: Strip HTML Tags, Keep the Layout",
  description:
    "Convert HTML to clean plain text: strip tags, scripts and styles but keep paragraphs, lists, tables and links. Paste code or a web page. In your browser.",
  tagline: "Strip HTML tags and keep readable paragraphs, lists and links.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["developers", "marketers", "writers", "data-analysts"],
  keywords: [
    "html to text",
    "strip html tags",
    "remove html tags",
    "html to plain text",
    "convert html to text",
    "extract text from html",
    "html tag remover",
    "email html to text",
  ],
  icon: CodeXml,
  related: ["html-entity-encoder", "text-cleaner", "html-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
