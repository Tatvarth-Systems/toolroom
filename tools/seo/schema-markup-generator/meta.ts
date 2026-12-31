import { Braces } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "schema-markup-generator",
  name: "Schema Markup Generator",
  seoTitle: "Schema Markup Generator: JSON-LD for Google Results",
  description:
    "Fill in a form and get JSON-LD for a local business, product, article, event, job, recipe or video. Checked against what Google requires. No sign-up.",
  tagline: "Tell Google what a page is about, without writing code.",
  category: "seo",
  group: "search-results",
  audiences: ["developers", "marketers", "small-business"],
  keywords: [
    "schema markup generator",
    "json-ld generator",
    "structured data generator",
    "local business schema",
    "product schema generator",
    "article schema",
    "event schema",
    "job posting schema",
    "breadcrumb schema",
    "rich results",
  ],
  icon: Braces,
  related: [
    "on-page-seo-checker",
    "google-snippet-preview",
    "json-formatter",
    "open-graph-preview",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
