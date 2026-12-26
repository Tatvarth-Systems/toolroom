import { Minimize2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-compressor",
  name: "Video Compressor",
  seoTitle: "Video Compressor: Smaller MP4 or an Exact Size Limit",
  description:
    "Compress videos in your browser, by quality or below a size in MB for email, Discord and forms. Several files at once, no upload and no watermark.",
  tagline: "Make videos smaller, by quality or to fit a size limit.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "students", "small-business"],
  keywords: [
    "video compressor",
    "compress video",
    "reduce video size",
    "compress mp4",
    "compress video to 25mb",
    "compress video for email",
    "compress video for discord",
    "make video smaller",
  ],
  icon: Minimize2,
  related: [
    "video-trimmer",
    "video-resizer",
    "video-converter",
    "image-compressor",
    "add-subtitles-to-video",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
  featured: true,
});
