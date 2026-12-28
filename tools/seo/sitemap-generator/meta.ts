import { Network } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sitemap-generator",
  name: "Sitemap Generator and Checker",
  seoTitle: "XML Sitemap Generator and Checker: From a List of URLs",
  description:
    "Turn a list of addresses into an XML sitemap, split automatically above 50,000, or check a sitemap you have for mistakes. Runs in your browser.",
  tagline:
    "Make a sitemap from a list of addresses, or find what's wrong with yours.",
  category: "seo",
  group: "crawling-and-redirects",
  audiences: ["developers", "marketers", "small-business"],
  keywords: [
    "sitemap generator",
    "xml sitemap generator",
    "sitemap checker",
    "sitemap validator",
    "create sitemap from url list",
    "sitemap index generator",
    "extract urls from sitemap",
    "sitemap lastmod",
  ],
  icon: Network,
  related: [
    "redirect-mapper",
    "robots-txt-generator",
    "url-extractor",
    "on-page-seo-checker",
    "xml-formatter",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
