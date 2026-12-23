import { ImagePlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "placeholder-image-generator",
  name: "Placeholder Image Generator",
  seoTitle: "Placeholder Image Generator: Any Size, No Links",
  description:
    "Make placeholder pictures in any size, color and text. Save PNG or SVG, or copy code that works offline and never depends on another website.",
  tagline: "Stand-ins for pictures that aren't ready yet.",
  category: "design",
  group: "svg-and-icons",
  audiences: ["designers", "developers"],
  keywords: [
    "placeholder image generator",
    "dummy image",
    "placeholder image",
    "image placeholder",
    "mockup image",
    "blank image generator",
    "svg placeholder",
    "sample image size",
  ],
  icon: ImagePlus,
  related: [
    "aspect-ratio-calculator",
    "svg-to-png",
    "css-pattern-generator",
    "lorem-ipsum-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
