import { Subtitles } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-subtitles-to-video",
  name: "Add Subtitles to Video",
  seoTitle: "Add Subtitles to Video: Burn SRT into MP4",
  description:
    "Burn subtitles from an SRT, VTT or ASS file into a video. Choose font, size, color and box, and check every line first. No upload, no watermark.",
  tagline: "Write subtitles into the picture, so that everybody sees them.",
  category: "media",
  group: "subtitles",
  audiences: ["marketers", "educators", "small-business"],
  keywords: [
    "add subtitles to video",
    "burn subtitles into video",
    "add srt to mp4",
    "hardcode subtitles",
    "add captions to video",
    "burn in captions",
    "subtitle video online",
    "merge srt and mp4",
  ],
  icon: Subtitles,
  related: [
    "auto-subtitle-generator",
    "subtitle-editor",
    "subtitle-shifter",
    "video-compressor",
    "safe-zone-checker",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  status: "stable",
});
