import { Layers } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "webp-to-png",
  name: "WebP to PNG",
  seoTitle: "WebP to PNG Converter That Keeps Transparency",
  description:
    "Convert WebP to PNG with see-through parts and every pixel intact. Good for logos, stickers and icons. Many files at once, and nothing is uploaded.",
  tagline: "Logos and stickers as PNG, still see-through.",
  category: "image",
  group: "convert",
  audiences: ["designers", "developers", "marketers", "writers"],
  keywords: [
    "webp to png",
    "convert webp to png",
    "webp to transparent png",
    "webp to png converter",
    "sticker to png",
    "bulk webp to png",
  ],
  icon: Layers,
  related: [
    "webp-to-jpg",
    "image-to-webp",
    "favicon-generator",
    "image-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
