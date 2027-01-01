import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-frame-extractor",
  name: "Video Frame Extractor",
  seoTitle: "Video Frame Extractor: Save Pictures from Video",
  description:
    "Save sharp pictures from a video as JPG or PNG. Step to the right frame, take one every few seconds, or make a contact sheet with times. No upload needed.",
  tagline:
    "Save single pictures from a video, a whole series or a contact sheet.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "designers", "students"],
  keywords: [
    "video frame extractor",
    "extract frames from video",
    "video to jpg",
    "video to images",
    "screenshot from video",
    "save picture from video",
    "mp4 to jpg",
    "video contact sheet",
  ],
  icon: Images,
  related: [
    "video-to-gif",
    "video-trimmer",
    "gif-frame-extractor",
    "image-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
