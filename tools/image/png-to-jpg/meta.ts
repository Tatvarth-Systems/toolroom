import { FileImage } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "png-to-jpg",
  name: "PNG to JPG",
  seoTitle: "PNG to JPG Converter with a Background Color You Choose",
  description:
    "Convert PNG to JPG and pick the color that goes behind see-through parts. Set the quality, convert many files at once and save them without an upload.",
  tagline: "Much smaller files for photos and screenshots saved as PNG.",
  category: "image",
  group: "convert",
  audiences: ["students", "small-business", "marketers", "writers"],
  keywords: [
    "png to jpg",
    "convert png to jpg",
    "png to jpeg",
    "png to jpg converter",
    "transparent png to jpg",
    "screenshot to jpg",
    "bulk png to jpg",
  ],
  icon: FileImage,
  related: [
    "jpg-to-png",
    "image-compressor",
    "compress-image-to-size",
    "image-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
