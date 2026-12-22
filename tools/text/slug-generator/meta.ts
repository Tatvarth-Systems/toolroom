import { Link2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "slug-generator",
  name: "Slug Generator",
  seoTitle: "Slug Generator: Turn Titles into Clean URL Slugs",
  description:
    "Turn page titles into clean, SEO-friendly URL slugs, one or many at once. Accents and Hindi become English letters. Free and runs in your browser.",
  tagline: "Turn titles into clean URL slugs, one at a time or a whole list.",
  category: "text",
  group: "generators",
  audiences: ["marketers", "developers", "writers", "small-business"],
  keywords: [
    "slug generator",
    "url slug generator",
    "slugify",
    "seo friendly url generator",
    "title to slug",
    "permalink generator",
    "hindi to english url slug",
    "bulk slug generator",
  ],
  icon: Link2,
  related: ["case-converter", "url-encoder", "text-cleaner"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
