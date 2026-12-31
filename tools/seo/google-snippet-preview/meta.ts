import { TextSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "google-snippet-preview",
  name: "Google Snippet Preview",
  seoTitle: "Google Snippet Preview: Check Title and Description Length",
  description:
    "See how a page title and meta description may look on Google, on a computer and a phone. Measure one page or a whole list, then copy the tags.",
  tagline:
    "See where Google may cut your title and description, before it does.",
  category: "seo",
  group: "search-results",
  audiences: ["marketers", "writers", "small-business", "developers"],
  keywords: [
    "google snippet preview",
    "serp preview",
    "serp simulator",
    "meta description length checker",
    "title tag length checker",
    "meta title preview",
    "google search preview",
    "meta tag generator",
    "bulk title checker",
  ],
  icon: TextSearch,
  related: [
    "on-page-seo-checker",
    "open-graph-preview",
    "schema-markup-generator",
    "character-counter",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
