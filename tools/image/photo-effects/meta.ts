import { WandSparkles } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "photo-effects",
  name: "Photo Effects",
  seoTitle: "Photo Effects: Sketch, Cartoon, Halftone, Pixel Art",
  description:
    "Turn photos into a pencil sketch, cartoon, halftone print, duotone, pixel art or glitch. See each effect on your own photo, one or many, with no upload.",
  tagline: "Turn a photo into a sketch, a cartoon, a print or pixel art.",
  category: "image",
  group: "effects",
  audiences: ["designers", "marketers", "students", "educators"],
  keywords: [
    "photo effects",
    "photo to sketch",
    "photo to cartoon",
    "halftone effect",
    "duotone image",
    "pixel art from photo",
    "glitch effect",
    "dither image",
  ],
  icon: WandSparkles,
  related: [
    "photo-editor",
    "add-text-to-image",
    "blur-image",
    "image-color-extractor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
