import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "clip-path-generator",
  name: "Clip Path Generator",
  seoTitle: "CSS Clip Path Generator: Triangles, Stars, Shapes",
  description:
    "Cut a picture or box into a triangle, star, arrow or your own shape by dragging its corners. Copy the CSS clip-path or save a cut-out PNG.",
  tagline: "Drag corners to cut any shape.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "clip path generator",
    "css clip path",
    "css triangle generator",
    "css shapes",
    "polygon generator css",
    "crop image to shape",
    "hexagon css",
    "clippy",
    "cut image into shape",
  ],
  icon: Scissors,
  related: [
    "border-radius-generator",
    "svg-wave-generator",
    "css-pattern-generator",
    "image-color-extractor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
