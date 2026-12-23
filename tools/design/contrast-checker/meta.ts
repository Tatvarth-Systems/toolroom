import { Contrast } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "contrast-checker",
  name: "Contrast Checker",
  seoTitle: "Color Contrast Checker for WCAG AA and AAA",
  description:
    "Check the contrast ratio of text and background colors against WCAG AA and AAA, and get the closest color that passes. Free, in your browser.",
  tagline: "See if your text is readable, and fix it if it isn't.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers", "marketers", "educators"],
  keywords: [
    "contrast checker",
    "color contrast checker",
    "colour contrast checker",
    "wcag contrast checker",
    "contrast ratio",
    "accessibility color checker",
    "wcag aa",
    "wcag aaa",
    "text background contrast",
  ],
  icon: Contrast,
  related: [
    "color-contrast-grid",
    "color-converter",
    "color-scale-generator",
    "palette-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
