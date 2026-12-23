import { Shrink } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-compressor",
  name: "Image Compressor",
  seoTitle: "Image Compressor: Make JPG, PNG and WebP Files Smaller",
  description:
    "Compress JPG, PNG and WebP pictures and compare before and after as you move the slider. Many files at once, no upload, no watermark, no limit per day.",
  tagline: "Smaller picture files, with the difference right before your eyes.",
  category: "image",
  group: "compress",
  audiences: ["developers", "marketers", "small-business", "writers"],
  keywords: [
    "image compressor",
    "compress image",
    "compress jpg",
    "compress png",
    "reduce image file size",
    "photo compressor",
    "bulk image compressor",
    "optimize images for web",
  ],
  icon: Shrink,
  related: [
    "compress-image-to-size",
    "image-resizer",
    "svg-optimizer",
    "compress-pdf",
    "compress-powerpoint",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
