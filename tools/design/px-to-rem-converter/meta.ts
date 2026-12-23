import { ArrowLeftRight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "px-to-rem-converter",
  name: "PX to REM Converter",
  seoTitle: "PX to REM Converter, Also for Whole CSS Files",
  description:
    "Convert px to rem and rem to px with any root size, or paste a whole stylesheet. Borders, comments and media queries are handled with care.",
  tagline: "One value or a whole stylesheet at once.",
  category: "design",
  group: "typography",
  audiences: ["designers", "developers"],
  keywords: [
    "px to rem",
    "rem to px",
    "pixel to rem converter",
    "css unit converter",
    "convert css to rem",
    "px to rem calculator",
    "root font size",
    "16px to rem",
  ],
  icon: ArrowLeftRight,
  related: [
    "clamp-generator",
    "type-scale-generator",
    "css-minifier",
    "font-previewer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
