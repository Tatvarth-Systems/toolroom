import { SquareRoundCorner } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "border-radius-generator",
  name: "Border Radius Generator",
  seoTitle: "CSS Border Radius and Blob Shape Generator",
  description:
    "Round each corner of a box, find the matching radius for a box inside it, or drag four handles to make a blob. Copy the CSS or save an SVG.",
  tagline: "Rounded corners, nested corners and blobs.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "border radius generator",
    "css border radius",
    "rounded corners css",
    "blob generator",
    "css blob shape",
    "fancy border radius",
    "organic shape generator",
    "nested border radius",
    "svg blob",
  ],
  icon: SquareRoundCorner,
  related: [
    "box-shadow-generator",
    "css-pattern-generator",
    "glassmorphism-generator",
    "neumorphism-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
