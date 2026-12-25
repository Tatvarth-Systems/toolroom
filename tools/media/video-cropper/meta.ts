import { Crop } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-cropper",
  name: "Video Cropper",
  seoTitle: "Video Cropper: Crop Videos and Remove Black Bars",
  description:
    "Cut the edges off a video in your browser. Drag a frame, pick a shape such as 9:16, or let the page find black bars. No upload and no watermark.",
  tagline: "Cut off edges and black bars while the video plays.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "small-business", "designers"],
  keywords: [
    "video cropper",
    "crop video",
    "crop video online",
    "remove black bars from video",
    "crop mp4",
    "crop video to 9:16",
    "crop screen recording",
    "cut edges off video",
  ],
  icon: Crop,
  related: [
    "video-resizer",
    "video-trimmer",
    "rotate-video",
    "image-cropper",
    "add-watermark-to-video",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
