import { RotateCw } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rotate-video",
  name: "Rotate Video",
  seoTitle: "Rotate Video: Turn, Flip or Mirror a Clip Online",
  description:
    "Turn a sideways video upright, mirror it or flip it in your browser. For every player, or in seconds without quality loss. No upload, no watermark.",
  tagline: "Turn a sideways clip upright, or mirror it.",
  category: "media",
  group: "video",
  audiences: ["students", "educators", "marketers", "small-business"],
  keywords: [
    "rotate video",
    "rotate video 90 degrees",
    "turn video upright",
    "flip video",
    "mirror video",
    "sideways video fix",
    "rotate mp4",
    "rotate video without losing quality",
  ],
  icon: RotateCw,
  related: [
    "video-cropper",
    "video-trimmer",
    "video-converter",
    "rotate-image",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
