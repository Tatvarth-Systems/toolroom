import { ALargeSmall } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "type-scale-generator",
  name: "Type Scale Generator",
  seoTitle: "Type Scale Generator with Fluid Sizes and CSS",
  description:
    "Build matching font sizes from one size and one ratio, with a calmer scale for phones. Export CSS variables, Tailwind CSS 4, Sass or JSON.",
  tagline: "Font sizes that belong together.",
  category: "design",
  group: "typography",
  audiences: ["designers", "developers"],
  keywords: [
    "type scale generator",
    "typography scale",
    "modular scale",
    "font size scale",
    "fluid type scale",
    "tailwind font sizes",
    "golden ratio typography",
    "heading sizes css",
  ],
  icon: ALargeSmall,
  related: [
    "clamp-generator",
    "px-to-rem-converter",
    "font-previewer",
    "color-scale-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
