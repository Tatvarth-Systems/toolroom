import { PanelsTopLeft } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "css-grid-generator",
  name: "CSS Grid Generator",
  seoTitle: "CSS Grid Generator: Draw a Layout, Copy the Code",
  description:
    "Drag over cells to draw a page layout and get clean CSS grid code with named areas or line numbers. Includes cards that wrap without media queries.",
  tagline: "Draw a layout, get the grid.",
  category: "design",
  group: "layout",
  audiences: ["designers", "developers"],
  keywords: [
    "css grid generator",
    "css grid layout",
    "grid template areas",
    "grid builder",
    "responsive grid css",
    "auto-fit minmax",
    "bento grid css",
    "css layout generator",
  ],
  icon: PanelsTopLeft,
  related: [
    "flexbox-generator",
    "clamp-generator",
    "css-button-generator",
    "aspect-ratio-calculator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
