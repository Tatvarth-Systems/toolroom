import { Eraser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "transparent-background-maker",
  name: "Transparent Background Maker",
  seoTitle: "Transparent Background Maker for Logos and Products",
  description:
    "Make the white or colored background of a logo, product photo or drawing transparent. Clean edges, one or many pictures, saved as PNG with no upload.",
  tagline: "Turn a plain background into a transparent one.",
  category: "image",
  group: "edit",
  audiences: ["designers", "small-business", "developers", "marketers"],
  keywords: [
    "transparent background maker",
    "make background transparent",
    "remove white background",
    "transparent png maker",
    "logo transparent background",
    "remove background from logo",
    "remove color from image",
    "png background remover",
  ],
  icon: Eraser,
  related: [
    "remove-background",
    "jpg-to-png",
    "signature-extractor",
    "favicon-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
