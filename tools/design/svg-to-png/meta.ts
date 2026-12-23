import { ImageDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "svg-to-png",
  name: "SVG to PNG",
  seoTitle: "SVG to PNG Converter: Sharp at Any Size",
  description:
    "Turn an SVG into a sharp PNG or JPG at the size you need, with a see-through or colored background. Saves 1x, 2x and 3x sets. Nothing is uploaded.",
  tagline: "Pick a size, get a crisp picture.",
  category: "design",
  group: "svg-and-icons",
  audiences: ["designers", "developers", "marketers"],
  keywords: [
    "svg to png",
    "convert svg to png",
    "svg to jpg",
    "svg converter",
    "export svg as png",
    "svg to png high resolution",
    "svg to png transparent",
    "2x 3x png",
  ],
  icon: ImageDown,
  related: [
    "svg-optimizer",
    "favicon-generator",
    "app-icon-generator",
    "placeholder-image-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
