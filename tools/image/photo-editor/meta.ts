import { SlidersHorizontal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "photo-editor",
  name: "Photo Editor",
  seoTitle: "Photo Editor Online: Light, Color, Looks and Crop",
  description:
    "Edit a photo in your browser: brightness, contrast, shadows, warmth, sharpness, ready-made looks, crop and straighten. No account, no upload, no watermark.",
  tagline: "Fix dull or dark photos and give them a look of their own.",
  category: "image",
  group: "edit",
  audiences: ["marketers", "small-business", "writers", "students"],
  keywords: [
    "photo editor",
    "photo editor online",
    "edit photo free",
    "adjust brightness of photo",
    "photo filters",
    "black and white photo",
    "fix dark photo",
    "increase contrast",
    "sharpen image",
  ],
  icon: SlidersHorizontal,
  related: [
    "image-cropper",
    "add-text-to-image",
    "image-compressor",
    "color-blindness-simulator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
