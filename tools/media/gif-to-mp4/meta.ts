import { Film } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gif-to-mp4",
  name: "GIF to MP4",
  seoTitle: "GIF to MP4 Converter: Turn a GIF into a Video",
  description:
    "Convert a GIF into an MP4 or WebM video that apps accept. Repeat short GIFs to a minimum length, enlarge small ones and pick a background. No upload.",
  tagline: "Turn a GIF into a small video that plays everywhere.",
  category: "media",
  group: "convert",
  audiences: ["marketers", "designers", "developers", "small-business"],
  keywords: [
    "gif to mp4",
    "convert gif to mp4",
    "gif to video",
    "gif to webm",
    "animated gif to video",
    "post gif as video",
    "gif to mp4 loop",
    "gif converter",
  ],
  icon: Film,
  related: [
    "video-to-gif",
    "gif-frame-extractor",
    "video-converter",
    "gif-maker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
