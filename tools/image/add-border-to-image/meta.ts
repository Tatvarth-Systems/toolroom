import { Frame } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-border-to-image",
  name: "Add Border to Image",
  seoTitle: "Add Border to Photo: Frames, Lines and Round Corners",
  description:
    "Put a white, colored or double border around one photo or many. Includes instant photo and gallery frames. The photo is never cropped and never uploaded.",
  tagline: "Frame photos with a clean border, one or many at a time.",
  category: "image",
  group: "edit",
  audiences: ["marketers", "designers", "small-business"],
  keywords: [
    "add border to image",
    "photo border",
    "white border on photo",
    "picture frame online",
    "polaroid frame",
    "add frame to photo",
    "border around picture",
    "rounded corners photo",
  ],
  icon: Frame,
  related: ["circle-crop", "image-resizer", "photo-editor", "image-cropper"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
