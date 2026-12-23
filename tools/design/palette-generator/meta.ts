import { SwatchBook } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "palette-generator",
  name: "Palette Generator",
  seoTitle: "Color Palette Generator from One Base Color",
  description:
    "Build a matching palette of five colors from one base color. Lock the ones you like, shuffle the rest and copy CSS, Tailwind or JSON. No sign-up.",
  tagline: "Start with one color and get four that go with it.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers", "marketers", "small-business"],
  keywords: [
    "palette generator",
    "color palette generator",
    "colour palette generator",
    "color scheme generator",
    "complementary colors",
    "analogous colors",
    "triadic colors",
    "color harmony",
    "color wheel",
    "matching colors",
  ],
  icon: SwatchBook,
  related: [
    "color-scale-generator",
    "color-contrast-grid",
    "color-converter",
    "contrast-checker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
