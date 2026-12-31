import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "on-page-seo-checker",
  name: "On-Page SEO Checker",
  seoTitle: "On-Page SEO Checker: Review Any Page from Its Source",
  description:
    "Paste the source of a page to check title, headings, alt text, links, canonical and structured data. Works for drafts and pages behind a login.",
  tagline: "Find missing tags, skipped headings and unnamed links on a page.",
  category: "seo",
  group: "search-results",
  audiences: ["marketers", "writers", "developers", "small-business"],
  keywords: [
    "on page seo checker",
    "seo checker without sign up",
    "heading checker",
    "h1 checker",
    "alt text checker",
    "canonical tag checker",
    "noindex checker",
    "keyword density checker",
    "seo audit html",
  ],
  icon: ScanSearch,
  related: [
    "google-snippet-preview",
    "schema-markup-generator",
    "robots-txt-generator",
    "word-counter",
    "readability-checker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
