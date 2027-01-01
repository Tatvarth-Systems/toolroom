import { ChartNoAxesCombined } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "search-console-analyzer",
  name: "Search Console Analyzer",
  seoTitle: "Search Console Analyzer: Find What to Improve First",
  description:
    "Open your Google Search Console export and see which searches are close to the top, seen but not clicked, or asked as questions. Stays on your device.",
  tagline: "Turn your Search Console export into a list of what to do next.",
  category: "seo",
  group: "search-results",
  audiences: ["marketers", "writers", "small-business"],
  keywords: [
    "search console analyzer",
    "gsc export analysis",
    "low ctr queries",
    "striking distance keywords",
    "search console csv",
    "find keyword opportunities",
    "brand vs non brand queries",
    "google search console report",
  ],
  icon: ChartNoAxesCombined,
  related: [
    "google-snippet-preview",
    "on-page-seo-checker",
    "redirect-mapper",
    "csv-viewer",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
