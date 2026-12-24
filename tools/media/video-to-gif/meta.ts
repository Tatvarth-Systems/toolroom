import { ImagePlay } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-to-gif",
  name: "Video to GIF",
  seoTitle: "Video to GIF: Convert MP4 to GIF, No Watermark",
  description:
    "Turn a part of a video into a GIF. Mark it on the strip, set width, speed and colors, and see the finished file with its size. No watermark, no upload.",
  tagline: "Turn a few seconds of a video into a GIF.",
  category: "media",
  group: "convert",
  audiences: ["marketers", "designers", "educators", "developers"],
  keywords: [
    "video to gif",
    "mp4 to gif",
    "convert video to gif",
    "mov to gif",
    "make gif from video",
    "webm to gif",
    "screen recording to gif",
    "video to animated gif",
  ],
  icon: ImagePlay,
  related: [
    "gif-to-mp4",
    "gif-maker",
    "video-frame-extractor",
    "video-trimmer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
