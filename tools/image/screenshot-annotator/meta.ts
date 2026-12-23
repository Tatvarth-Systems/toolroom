import { MoveUpRight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "screenshot-annotator",
  name: "Screenshot Annotator",
  seoTitle: "Annotate Screenshots: Arrows, Steps, Text and Boxes",
  description:
    "Paste a screenshot and add arrows, numbered steps, text, boxes and highlights. Pixelate or cover private parts, then copy the result straight into a chat.",
  tagline: "Point at things, number the steps and hide what is private.",
  category: "image",
  group: "edit",
  audiences: ["developers", "educators", "designers", "writers"],
  keywords: [
    "annotate screenshot",
    "screenshot editor",
    "add arrow to image",
    "draw on screenshot",
    "numbered steps on image",
    "highlight screenshot",
    "mark up image",
    "screenshot annotation tool",
  ],
  icon: MoveUpRight,
  related: [
    "screenshot-mockup",
    "blur-image",
    "add-text-to-image",
    "image-cropper",
    "image-compressor",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
