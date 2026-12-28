import { Waypoints } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "redirect-mapper",
  name: "Redirect Mapper",
  seoTitle: "Redirect Mapper: Match Old URLs to New for a Site Move",
  description:
    "Moving to a new website? Paste the old and new addresses. Each old page is matched with its new one, gaps are shown and the redirects are written for you.",
  tagline: "Match every old page with its new one before your website moves.",
  category: "seo",
  group: "crawling-and-redirects",
  audiences: ["marketers", "developers", "small-business"],
  keywords: [
    "redirect mapping tool",
    "url mapping site migration",
    "301 redirect map",
    "website migration redirects",
    "match old urls to new urls",
    "redirect mapping template",
    "site move seo",
  ],
  icon: Waypoints,
  related: [
    "redirect-generator",
    "sitemap-generator",
    "search-console-analyzer",
    "url-extractor",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
