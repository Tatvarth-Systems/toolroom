import { RotateCw } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rotate-image",
  name: "Rotate Image",
  seoTitle: "Rotate, Flip and Straighten Images Online",
  description:
    "Turn photos left or right, mirror selfies and straighten a crooked horizon to a tenth of a degree. One picture or many at once, all in your browser.",
  tagline: "Turn, mirror or level photos that came out the wrong way.",
  category: "image",
  group: "edit",
  audiences: ["students", "small-business", "writers"],
  keywords: [
    "rotate image",
    "flip image",
    "mirror image",
    "straighten photo",
    "rotate photo 90 degrees",
    "unmirror selfie",
    "turn picture sideways",
    "fix crooked photo",
  ],
  icon: RotateCw,
  related: ["image-cropper", "image-resizer", "rotate-pdf", "images-to-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
