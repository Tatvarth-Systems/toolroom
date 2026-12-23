import { Globe } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-to-webp",
  name: "Image to WebP",
  seoTitle: "Image to WebP: Convert JPG and PNG for Faster Pages",
  description:
    "Convert JPG, PNG, HEIC and other pictures to WebP for your website. Set the quality or keep every pixel, and convert a whole folder without an upload.",
  tagline: "Lighter pictures for websites, with transparency.",
  category: "image",
  group: "convert",
  audiences: ["developers", "marketers", "designers", "small-business"],
  keywords: [
    "image to webp",
    "jpg to webp",
    "png to webp",
    "convert to webp",
    "webp converter",
    "jpeg to webp",
    "bulk webp converter",
    "lossless webp",
  ],
  icon: Globe,
  related: [
    "image-compressor",
    "webp-to-jpg",
    "image-resizer",
    "svg-optimizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
