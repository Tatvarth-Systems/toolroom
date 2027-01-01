import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-trimmer",
  name: "Video Trimmer",
  seoTitle: "Video Trimmer: Cut Videos with No Quality Loss",
  description:
    "Cut a part out of a video in your browser. Fast and without quality loss, or exact to the frame. No upload, no watermark, and long videos work too.",
  tagline: "Keep the good part of a video, without loss or exact to the frame.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "students", "small-business"],
  keywords: [
    "video trimmer",
    "cut video online",
    "video cutter",
    "trim mp4",
    "trim video without losing quality",
    "shorten video",
    "cut mov file",
    "lossless video cutter",
  ],
  icon: Scissors,
  related: [
    "video-converter",
    "video-to-mp3",
    "mute-video",
    "safe-zone-checker",
    "add-subtitles-to-video",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
