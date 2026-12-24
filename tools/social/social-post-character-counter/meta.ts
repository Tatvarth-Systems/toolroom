import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "social-post-character-counter",
  name: "Social Post Character Counter",
  seoTitle: "Social Media Character Counter: X, Instagram, LinkedIn",
  description:
    "Check one post against the limits of X, Threads, Bluesky, Instagram, LinkedIn, TikTok and more at once, counted the way each one counts. Nothing is sent.",
  tagline:
    "See whether your post fits on every platform, and what people read first.",
  category: "social",
  group: "writing",
  audiences: ["marketers", "writers", "small-business"],
  keywords: [
    "social media character counter",
    "twitter character counter",
    "x character limit",
    "instagram caption length",
    "linkedin character limit",
    "threads character limit",
    "bluesky character limit",
    "youtube title length",
    "tweet length checker",
  ],
  icon: Gauge,
  related: [
    "character-counter",
    "thread-splitter",
    "instagram-caption-formatter",
    "linkedin-text-formatter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
