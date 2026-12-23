import { Spline } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cubic-bezier-generator",
  name: "Cubic Bezier Generator",
  seoTitle: "Cubic Bezier Generator for CSS Easing Curves",
  description:
    "Shape a CSS easing curve with two handles, play it next to an even speed and copy the cubic-bezier code. Includes ready-made and overshoot curves.",
  tagline: "See and feel an easing curve before you use it.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "cubic bezier generator",
    "css easing generator",
    "easing curve",
    "ease in out",
    "css transition timing function",
    "bezier curve editor",
    "animation easing",
    "css bounce easing",
  ],
  icon: Spline,
  related: [
    "css-loader-generator",
    "css-button-generator",
    "clip-path-generator",
    "gradient-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
