import { Rainbow } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gradient-generator",
  name: "Gradient Generator",
  seoTitle: "CSS Gradient Generator: Linear, Radial and Conic",
  description:
    "Make linear, radial and conic CSS gradients with up to eight colors and no grey middle. Copy the CSS, save a PNG or share a link. Free.",
  tagline: "Smooth CSS gradients without the muddy middle.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers", "marketers"],
  keywords: [
    "gradient generator",
    "css gradient generator",
    "linear gradient",
    "radial gradient",
    "conic gradient",
    "oklch gradient",
    "gradient background",
    "color gradient maker",
    "gradient png",
  ],
  icon: Rainbow,
  related: [
    "mesh-gradient-generator",
    "palette-generator",
    "noise-texture-generator",
    "color-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
