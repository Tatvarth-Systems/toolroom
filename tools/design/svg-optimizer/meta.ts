import { FileCode2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "svg-optimizer",
  name: "SVG Optimizer",
  seoTitle: "SVG Optimizer: Shrink SVG Files and Compare",
  description:
    "Make SVG files smaller and check that they look the same. Removes editor leftovers and scripts, compares before and after, and uploads nothing.",
  tagline: "Smaller files, same picture, and proof of both.",
  category: "design",
  group: "svg-and-icons",
  audiences: ["designers", "developers"],
  keywords: [
    "svg optimizer",
    "svg optimiser",
    "compress svg",
    "svg minifier",
    "reduce svg size",
    "clean svg code",
    "svgo online",
    "remove svg metadata",
    "svg file size",
  ],
  icon: FileCode2,
  related: [
    "svg-to-png",
    "svg-to-jsx",
    "svg-wave-generator",
    "favicon-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
