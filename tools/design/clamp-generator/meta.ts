import { Scaling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "clamp-generator",
  name: "CSS Clamp Generator",
  seoTitle: "CSS Clamp Generator for Fluid Type and Spacing",
  description:
    "Set a size for phones and one for large screens and get the CSS clamp() in between. With a live graph, container units and a zoom check.",
  tagline: "Sizes that grow smoothly with the screen.",
  category: "design",
  group: "typography",
  audiences: ["designers", "developers"],
  keywords: [
    "css clamp generator",
    "clamp calculator",
    "fluid typography",
    "responsive font size",
    "fluid spacing",
    "clamp css",
    "min max font size",
    "vw font size calculator",
  ],
  icon: Scaling,
  related: [
    "type-scale-generator",
    "px-to-rem-converter",
    "font-previewer",
    "css-button-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
