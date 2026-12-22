import { Blend } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "color-scale-generator",
  name: "Color Scale Generator",
  seoTitle: "Tailwind Color Scale Generator: Shades 50 to 950",
  description:
    "Turn one brand color into eleven even shades from 50 to 950. Copy them for Tailwind CSS 4 or 3, CSS variables, Sass or JSON. Runs in your browser.",
  tagline: "One brand color in, eleven matching shades out.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers"],
  keywords: [
    "color scale generator",
    "tailwind color generator",
    "tailwind palette generator",
    "color shades generator",
    "colour shades",
    "tints and shades",
    "oklch color scale",
    "50 to 950 colors",
    "design system colors",
    "brand color shades",
  ],
  icon: Blend,
  related: [
    "palette-generator",
    "contrast-checker",
    "color-converter",
    "color-contrast-grid",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
