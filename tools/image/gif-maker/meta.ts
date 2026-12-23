import { Clapperboard } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gif-maker",
  name: "GIF Maker",
  seoTitle: "GIF Maker: Turn Pictures into a GIF, No Watermark",
  description:
    "Make a moving GIF from photos or drawings. Set order, speed, size and repeats, and watch the finished file before you save it. No watermark and no upload.",
  tagline: "Turn a series of pictures into a moving GIF.",
  category: "image",
  group: "effects",
  audiences: ["marketers", "designers", "educators", "small-business"],
  keywords: [
    "gif maker",
    "make a gif from photos",
    "images to gif",
    "photo to gif",
    "animated gif creator",
    "jpg to gif",
    "png to gif",
    "slideshow gif",
  ],
  icon: Clapperboard,
  related: [
    "gif-frame-extractor",
    "meme-generator",
    "combine-images",
    "image-resizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
