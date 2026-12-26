import { Captions } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "subtitle-editor",
  name: "Subtitle Editor",
  seoTitle: "Subtitle Editor: Create and Fix SRT Files Online",
  description:
    "Write or correct subtitles beside the video. Set times with one click, split and join lines, see what is hard to read, and save as SRT or VTT.",
  tagline: "Write and correct subtitles while the video plays.",
  category: "media",
  group: "subtitles",
  audiences: ["educators", "marketers", "writers", "students"],
  keywords: [
    "subtitle editor",
    "srt editor",
    "edit subtitles online",
    "create srt file",
    "subtitle maker",
    "caption editor",
    "vtt editor",
    "add captions manually",
  ],
  icon: Captions,
  related: [
    "auto-subtitle-generator",
    "subtitle-shifter",
    "subtitle-converter",
    "add-subtitles-to-video",
    "video-trimmer",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-26",
  status: "stable",
});
