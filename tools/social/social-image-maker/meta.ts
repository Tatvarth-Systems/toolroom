import { ImagePlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "social-image-maker",
  name: "Social Image Maker",
  seoTitle: "Social Media Image Maker: Any Platform's Size, Free",
  description:
    "Make images for Instagram, Facebook, X, LinkedIn, YouTube and more. Add text, a photo or gradient and your logo, with no watermark, account or upload.",
  tagline: "Text, photo and logo in the exact size of any platform.",
  category: "social",
  group: "images",
  audiences: ["marketers", "small-business", "designers", "educators"],
  keywords: [
    "social media image maker",
    "social media post maker",
    "instagram post maker",
    "facebook cover maker",
    "instagram story maker",
    "make social media graphics",
    "text post maker",
    "free post maker without watermark",
    "pinterest pin maker",
  ],
  icon: ImagePlus,
  related: [
    "social-image-size-guide",
    "social-image-resizer",
    "add-text-to-image",
    "gradient-generator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
