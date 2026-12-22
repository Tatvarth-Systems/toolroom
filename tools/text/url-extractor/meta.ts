import { Link } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "url-extractor",
  name: "URL Extractor",
  seoTitle: "URL Extractor: Extract Links from Text, HTML or a Page",
  description:
    "Extract every link from text, HTML or a copied web page, remove duplicates and tracking tags, or list the websites only. Free, in your browser.",
  tagline:
    "Pull every link out of text or a page, without duplicates or tracking tags.",
  category: "text",
  group: "extractors",
  audiences: ["marketers", "developers", "data-analysts", "writers"],
  keywords: [
    "url extractor",
    "extract links from text",
    "link extractor",
    "extract urls from html",
    "get all links from a web page",
    "remove utm parameters",
    "extract domains from urls",
    "url grabber",
  ],
  icon: Link,
  related: ["email-extractor", "url-parser", "url-encoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
