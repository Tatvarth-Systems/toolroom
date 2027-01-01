import { WandSparkles } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "auto-subtitle-generator",
  name: "Auto Subtitle Generator",
  seoTitle: "Auto Subtitle Generator: Make an SRT From a Video",
  description:
    "Let your browser write timed subtitles for a video, correct them beside the player and save SRT or VTT. No upload, no watermark and no account.",
  tagline: "Get timed subtitles from the speech in a video, then correct them.",
  category: "media",
  group: "subtitles",
  audiences: ["marketers", "educators", "writers", "small-business"],
  keywords: [
    "auto subtitle generator",
    "automatic subtitles",
    "generate subtitles from video",
    "auto caption generator",
    "video to srt",
    "audio to srt",
    "ai subtitles free",
    "caption generator without watermark",
  ],
  icon: WandSparkles,
  related: [
    "add-subtitles-to-video",
    "subtitle-editor",
    "audio-to-text",
    "subtitle-converter",
  ],
  addedAt: "2026-12-26",
  updatedAt: "2026-12-30",
  status: "beta",
});
