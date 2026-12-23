import { Crop } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-cropper",
  name: "Image Cropper",
  seoTitle: "Crop Image Online: Free, Fixed Shapes or Exact Pixels",
  description:
    "Crop a photo by hand, to a fixed shape such as 1:1, 4:5 or 16:9, or to exact pixels. Works with mouse, touch and keyboard. The photo stays with you.",
  tagline: "Cut a photo to the part that matters, down to the pixel.",
  category: "image",
  group: "resize-and-crop",
  audiences: ["marketers", "writers", "students", "designers"],
  keywords: [
    "image cropper",
    "crop image",
    "crop photo online",
    "crop picture to square",
    "crop image to 16:9",
    "cut image",
    "crop screenshot",
    "crop image by pixels",
  ],
  icon: Crop,
  related: [
    "image-resizer",
    "fit-image-without-cropping",
    "rotate-image",
    "crop-pdf",
    "blur-image",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
