import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-speed-changer",
  name: "Video Speed Changer",
  seoTitle: "Video Speed Changer: Speed Up or Slow Down Clips",
  description:
    "Speed up a video up to 4 times or slow it down to a quarter, with voices that keep their natural pitch. In your browser, no upload and no watermark.",
  tagline: "Play a video faster or slower for good, with natural voices.",
  category: "media",
  group: "video",
  audiences: ["educators", "marketers", "students", "small-business"],
  keywords: [
    "video speed changer",
    "speed up video",
    "slow down video",
    "slow motion video",
    "2x video",
    "fast forward video",
    "timelapse from video",
    "change video speed",
  ],
  icon: Gauge,
  related: [
    "audio-speed-changer",
    "video-trimmer",
    "mute-video",
    "video-compressor",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
