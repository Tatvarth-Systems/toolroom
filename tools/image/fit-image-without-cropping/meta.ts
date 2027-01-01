import { Proportions } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fit-image-without-cropping",
  name: "Fit Image Without Cropping",
  seoTitle: "Fit Image Without Cropping: Square, 4:5, 9:16 with Blur",
  description:
    "Make any photo square, 4:5 or 9:16 without cutting anything off. Fill the space with a blurred copy, a matching color or white. For one photo or many.",
  tagline: "Bring photos to any shape with nothing cut off.",
  category: "image",
  group: "resize-and-crop",
  audiences: ["marketers", "small-business", "designers", "writers"],
  keywords: [
    "fit image without cropping",
    "make photo square without cropping",
    "blur background square",
    "no crop",
    "image to 1:1",
    "photo to 9:16",
    "add white space to image",
    "square photo maker",
  ],
  icon: Proportions,
  related: [
    "image-cropper",
    "add-border-to-image",
    "image-resizer",
    "collage-maker",
    "social-image-resizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
