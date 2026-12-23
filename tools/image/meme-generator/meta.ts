import { Laugh } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "meme-generator",
  name: "Meme Generator",
  seoTitle: "Meme Generator: Your Own Picture, No Watermark",
  description:
    "Put a top and bottom text on your own picture, or a caption on a white bar above it. Text fits itself to the picture. Free, with no watermark or upload.",
  tagline: "Put captions on your own pictures, without a watermark.",
  category: "image",
  group: "effects",
  audiences: ["marketers", "writers", "students", "educators"],
  keywords: [
    "meme generator",
    "meme maker",
    "meme maker no watermark",
    "top text bottom text",
    "add caption to meme",
    "make a meme from photo",
    "meme text on image",
    "white bar caption",
  ],
  icon: Laugh,
  related: [
    "add-text-to-image",
    "gif-maker",
    "image-cropper",
    "fit-image-without-cropping",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
