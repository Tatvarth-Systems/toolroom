import { Ruler } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "social-image-size-guide",
  name: "Social Image Size Guide",
  seoTitle: "Social Media Image Sizes, with a Check of Your Picture",
  description:
    "Image sizes for Instagram, Facebook, X, LinkedIn, YouTube, Pinterest and more, each with its source. Drop a picture to see what every platform would crop.",
  tagline: "Every size with its source, and what it does to your own picture.",
  category: "social",
  group: "previews",
  audiences: ["marketers", "designers", "small-business"],
  keywords: [
    "social media image sizes",
    "instagram post size",
    "facebook cover size",
    "linkedin banner size",
    "youtube banner size",
    "twitter header size",
    "pinterest pin size",
    "social media size chart",
    "whatsapp status size",
  ],
  icon: Ruler,
  related: [
    "social-image-resizer",
    "safe-zone-checker",
    "image-cropper",
    "aspect-ratio-calculator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
