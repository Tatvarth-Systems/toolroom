import { Smartphone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "heic-to-jpg",
  name: "HEIC to JPG",
  seoTitle: "HEIC to JPG: Convert iPhone Photos in Your Browser",
  description:
    "Turn HEIC photos from an iPhone into JPG or PNG on Windows, Android or Mac. Many at once, colors kept right, location removed, and nothing is uploaded.",
  tagline: "Open iPhone photos anywhere, as plain JPG files.",
  category: "image",
  group: "convert",
  audiences: ["students", "small-business", "writers", "marketers"],
  keywords: [
    "heic to jpg",
    "convert heic to jpg",
    "heic converter",
    "iphone photo to jpg",
    "heif to jpg",
    "open heic on windows",
    "heic to png",
    "bulk heic to jpg",
  ],
  icon: Smartphone,
  related: [
    "image-converter",
    "compress-image-to-size",
    "images-to-pdf",
    "image-metadata-remover",
    "photo-organizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
