import { Film } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gif-frame-extractor",
  name: "GIF Frame Extractor",
  seoTitle: "GIF Frame Extractor: Split a GIF into PNG or JPG",
  description:
    "Take a GIF apart into its frames. Pick single ones or all, and save them as PNG or JPG in a ZIP or as one sprite sheet. It works in your browser, no upload.",
  tagline: "Save single frames of a GIF, or all of them.",
  category: "image",
  group: "effects",
  audiences: ["designers", "developers", "educators", "marketers"],
  keywords: [
    "gif frame extractor",
    "split gif into frames",
    "gif to png",
    "gif to jpg",
    "extract frames from gif",
    "gif to sprite sheet",
    "save frame of gif",
    "gif splitter",
  ],
  icon: Film,
  related: ["gif-maker", "image-converter", "combine-images", "image-splitter"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
