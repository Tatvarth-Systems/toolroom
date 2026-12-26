import { ListVideo } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "youtube-chapters-generator",
  name: "YouTube Chapters Generator",
  seoTitle: "YouTube Chapters Generator: Timestamps That Work",
  description:
    "Paste rough timestamps and get a chapter list for your YouTube description. Finds what breaks chapters, such as a missing 00:00 or a part under 10 seconds.",
  tagline: "Clean up timestamps, and find out why YouTube chapters don't show.",
  category: "social",
  group: "writing",
  audiences: ["marketers", "educators", "writers"],
  keywords: [
    "youtube chapters generator",
    "youtube timestamp generator",
    "youtube chapters not showing",
    "youtube timestamps format",
    "video chapters",
    "add chapters to youtube video",
    "youtube description timestamps",
    "chapter markers to youtube",
  ],
  icon: ListVideo,
  related: [
    "youtube-link-generator",
    "social-post-character-counter",
    "youtube-thumbnail-preview",
    "qr-code-generator",
    "stopwatch",
    "subtitle-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
