import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "color-contrast-grid",
  name: "Color Contrast Grid",
  seoTitle: "Color Contrast Grid: Test a Whole Palette at Once",
  description:
    "Paste your brand colors and see every text and background pair with its WCAG contrast ratio in one table. Save it as CSV. Runs in your browser.",
  tagline: "Every color pair in your palette, checked in one table.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers", "marketers"],
  keywords: [
    "color contrast grid",
    "contrast matrix",
    "colour contrast matrix",
    "accessible color combinations",
    "brand color accessibility",
    "palette contrast checker",
    "accessible palette",
    "wcag color pairs",
  ],
  icon: Grid3x3,
  related: [
    "contrast-checker",
    "palette-generator",
    "color-scale-generator",
    "color-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
