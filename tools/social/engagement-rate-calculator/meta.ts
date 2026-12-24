import { HeartHandshake } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "engagement-rate-calculator",
  name: "Engagement Rate Calculator",
  seoTitle: "Engagement Rate Calculator: by Views, Reach or Followers",
  description:
    "Work out the engagement rate of a post or account by views, reach and followers, with every step shown. Compare posts and find your usual rate.",
  tagline: "One rate on three bases, and a fair look at several posts.",
  category: "social",
  group: "creators",
  audiences: ["marketers", "small-business", "writers"],
  keywords: [
    "engagement rate calculator",
    "instagram engagement rate calculator",
    "engagement rate formula",
    "linkedin engagement rate",
    "tiktok engagement rate calculator",
    "engagement rate by reach",
    "calculate engagement rate",
    "youtube engagement rate",
    "average engagement rate",
  ],
  icon: HeartHandshake,
  related: [
    "ad-metrics-calculator",
    "utm-builder",
    "giveaway-picker",
    "social-post-character-counter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
