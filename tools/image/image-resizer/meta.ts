import { Scaling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-resizer",
  name: "Image Resizer",
  seoTitle: "Image Resizer: Change Size in Pixels, Percent or cm",
  description:
    "Resize one photo or a whole batch by pixels, percent or print size in cm, mm and inches. Fit, fill or pad to exact dimensions. Runs on your device.",
  tagline: "Give photos the exact size a website, form or print shop wants.",
  category: "image",
  group: "resize-and-crop",
  audiences: ["marketers", "small-business", "designers", "students"],
  keywords: [
    "image resizer",
    "resize image",
    "resize photo in cm",
    "change image dimensions",
    "bulk image resizer",
    "resize image to 1080x1080",
    "photo size converter",
    "enlarge image",
  ],
  icon: Scaling,
  related: [
    "compress-image-to-size",
    "image-cropper",
    "print-size-calculator",
    "aspect-ratio-calculator",
    "social-image-resizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
