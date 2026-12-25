import { Timer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "subtitle-shifter",
  name: "Subtitle Shifter",
  seoTitle: "Subtitle Shifter: Sync SRT Files and Fix Delay",
  description:
    "Fix subtitles that come too early or too late. Move all by some seconds, match two moments to stop drifting, or change the frame rate. Free, no upload.",
  tagline: "Bring subtitles back in step with the voices.",
  category: "media",
  group: "subtitles",
  audiences: ["students", "educators", "marketers"],
  keywords: [
    "subtitle shifter",
    "sync subtitles",
    "subtitle delay",
    "shift srt",
    "fix subtitle timing",
    "resync subtitles",
    "subtitles out of sync",
    "srt time shift",
  ],
  icon: Timer,
  related: [
    "subtitle-editor",
    "subtitle-converter",
    "add-subtitles-to-video",
    "video-speed-changer",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  status: "stable",
});
