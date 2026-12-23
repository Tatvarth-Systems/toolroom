import { FileDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "avif-to-jpg",
  name: "AVIF to JPG",
  seoTitle: "AVIF to JPG Converter: Also Saves PNG, No Upload",
  description:
    "Convert AVIF pictures to JPG or PNG when an editor, form or office program refuses them. Set the quality, convert many at once and keep files private.",
  tagline: "Turns the newest web format into the most common one.",
  category: "image",
  group: "convert",
  audiences: ["writers", "marketers", "designers", "students"],
  keywords: [
    "avif to jpg",
    "convert avif to jpg",
    "avif to jpeg",
    "avif to png",
    "open avif file",
    "avif converter",
    "save avif as jpg",
  ],
  icon: FileDown,
  related: [
    "webp-to-jpg",
    "heic-to-jpg",
    "image-compressor",
    "image-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
