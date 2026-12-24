import { Proportions } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "aspect-ratio-calculator",
  name: "Aspect Ratio Calculator",
  seoTitle: "Aspect Ratio Calculator for Images and Video",
  description:
    "Find the aspect ratio of any size, resize pictures and video without stretching, and see what a crop to 16:9, 4:5 or 1:1 would cut off.",
  tagline: "Right shape, nothing stretched.",
  category: "design",
  group: "layout",
  audiences: ["designers", "marketers", "developers"],
  keywords: [
    "aspect ratio calculator",
    "16:9 calculator",
    "image ratio",
    "resize without stretching",
    "video aspect ratio",
    "crop calculator",
    "4:5 ratio",
    "screen ratio",
    "ratio finder",
  ],
  icon: Proportions,
  related: [
    "print-size-calculator",
    "css-grid-generator",
    "clip-path-generator",
    "image-color-extractor",
    "social-image-size-guide",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
