import { Pipette } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "color-converter",
  name: "Color Converter",
  seoTitle: "Color Converter: HEX, RGB, HSL, OKLCH and CMYK",
  description:
    "Convert any color between HEX, RGB, HSL, HSV, HWB, OKLCH and CMYK, pick one from your screen and find its closest CSS name. Runs in your browser.",
  tagline: "Paste a color in any format and copy it in all the others.",
  category: "design",
  group: "color",
  audiences: ["designers", "developers", "marketers"],
  keywords: [
    "color converter",
    "colour converter",
    "hex to rgb",
    "rgb to hex",
    "hex to hsl",
    "hex to oklch",
    "hex to cmyk",
    "color picker",
    "colour picker",
    "eyedropper",
    "color name finder",
  ],
  icon: Pipette,
  related: [
    "contrast-checker",
    "color-scale-generator",
    "palette-generator",
    "color-contrast-grid",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
