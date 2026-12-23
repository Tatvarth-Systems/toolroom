import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-converter",
  name: "Image Converter",
  seoTitle: "Image Converter: JPG, PNG, WebP, AVIF, HEIC and TIFF",
  description:
    "Convert pictures between formats in your browser. Opens HEIC, TIFF, WebP, AVIF, GIF and BMP, saves JPG, PNG, WebP or AVIF. Many at once, no upload.",
  tagline: "Any common picture in, the format you need out.",
  category: "image",
  group: "convert",
  audiences: ["marketers", "designers", "developers", "students"],
  keywords: [
    "image converter",
    "convert image",
    "picture format converter",
    "photo converter",
    "bulk image converter",
    "change image format",
    "bmp to jpg",
    "gif to png",
  ],
  icon: Images,
  related: ["heic-to-jpg", "image-to-webp", "image-compressor", "svg-to-png"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
