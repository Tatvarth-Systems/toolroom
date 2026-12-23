import { ImageDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "webp-to-jpg",
  name: "WebP to JPG",
  seoTitle: "WebP to JPG: Open Saved Website Pictures Anywhere",
  description:
    "Convert WebP pictures saved from websites to JPG, so that Office, older editors, print shops and forms accept them. Many at once, nothing uploaded.",
  tagline: "For the picture you saved and now can't use.",
  category: "image",
  group: "convert",
  audiences: ["students", "writers", "marketers", "small-business"],
  keywords: [
    "webp to jpg",
    "convert webp to jpg",
    "webp to jpeg",
    "webp converter",
    "save webp as jpg",
    "open webp file",
    "bulk webp to jpg",
  ],
  icon: ImageDown,
  related: ["webp-to-png", "image-to-webp", "avif-to-jpg", "image-converter"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
