import { Printer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "print-size-calculator",
  name: "Print Size Calculator",
  seoTitle: "Print Size Calculator: Pixels, DPI and Paper",
  description:
    "Check if a picture has enough pixels for A4, a poster or a photo print. Takes viewing distance and bleed into account and shows what is cut off.",
  tagline: "Will it look sharp on paper?",
  category: "design",
  group: "layout",
  audiences: ["designers", "marketers", "small-business"],
  keywords: [
    "print size calculator",
    "dpi calculator",
    "pixels to print size",
    "ppi calculator",
    "photo print size",
    "a4 in pixels",
    "poster resolution",
    "image size for printing",
    "300 dpi",
  ],
  icon: Printer,
  related: [
    "aspect-ratio-calculator",
    "color-converter",
    "length-converter",
    "image-color-extractor",
    "graph-paper-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
