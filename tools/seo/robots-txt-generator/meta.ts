import { Bot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "robots-txt-generator",
  name: "Robots.txt Generator and Tester",
  seoTitle: "Robots.txt Generator and Tester, with AI Crawlers",
  description:
    "Write a robots.txt, choose which AI crawlers to keep out, and test addresses to see which rule decides. Follows Google's published matching rules.",
  tagline: "Decide which crawlers may visit which pages, and test it first.",
  category: "seo",
  group: "crawling-and-redirects",
  audiences: ["developers", "marketers", "small-business"],
  keywords: [
    "robots.txt generator",
    "robots.txt tester",
    "block ai crawlers",
    "block gptbot",
    "robots.txt wordpress",
    "robots.txt validator",
    "disallow all robots.txt",
    "claudebot robots.txt",
    "google-extended",
  ],
  icon: Bot,
  related: [
    "sitemap-generator",
    "on-page-seo-checker",
    "user-agent-parser",
    "csp-generator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
