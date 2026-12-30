import { CircleUserRound } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "circle-crop",
  name: "Circle Crop",
  seoTitle: "Circle Crop: Round Profile Pictures and Rounded Corners",
  description:
    "Cut a photo to a circle, a rounded square or a picture with rounded corners. Add a colored ring and save a PNG that is see-through around it. No upload.",
  tagline: "Cut a photo to a circle, with see-through corners.",
  category: "image",
  group: "resize-and-crop",
  audiences: ["marketers", "designers", "students"],
  keywords: [
    "circle crop",
    "crop image to circle",
    "round profile picture",
    "circle photo maker",
    "rounded corners image",
    "round image online",
    "crop photo round",
    "circular logo",
  ],
  icon: CircleUserRound,
  related: [
    "image-cropper",
    "add-border-to-image",
    "image-resizer",
    "remove-background",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
