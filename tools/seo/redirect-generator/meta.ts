import { CornerUpRight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "redirect-generator",
  name: "Redirect Generator",
  seoTitle: "301 Redirect Generator: htaccess, Nginx, Cloudflare, Next.js",
  description:
    "Turn a list of old and new addresses into redirect rules for Apache, Nginx, Cloudflare, Netlify, Next.js or Shopify. Finds loops and shortens chains.",
  tagline: "Paste old and new addresses, get rules your server understands.",
  category: "seo",
  group: "crawling-and-redirects",
  audiences: ["developers", "marketers", "small-business"],
  keywords: [
    "301 redirect generator",
    "htaccess redirect generator",
    "nginx redirect generator",
    "http to https redirect",
    "www to non-www redirect",
    "nextjs redirects",
    "cloudflare bulk redirects csv",
    "redirect domain",
    "shopify redirect csv",
  ],
  icon: CornerUpRight,
  related: [
    "redirect-mapper",
    "http-status-codes",
    "sitemap-generator",
    "url-parser",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
