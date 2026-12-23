import { Eye } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "color-blindness-simulator",
  name: "Color Blindness Simulator",
  seoTitle: "Color Blindness Simulator for Images and Palettes",
  description:
    "See a picture, chart or palette the way people with red, green or blue color blindness do, and find colors they mix up. Runs in your browser.",
  tagline: "Check if your colors still make sense to everyone.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers", "educators", "data-analysts"],
  keywords: [
    "color blindness simulator",
    "colour blindness simulator",
    "color blind test for images",
    "deuteranopia simulator",
    "protanopia simulator",
    "tritanopia",
    "color blind friendly palette",
    "colorblind checker",
    "accessible chart colors",
  ],
  icon: Eye,
  related: [
    "contrast-checker",
    "color-contrast-grid",
    "image-color-extractor",
    "csv-chart-maker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
