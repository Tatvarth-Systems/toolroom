import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "social-image-resizer",
  name: "Social Image Resizer",
  seoTitle: "Social Media Image Resizer: One Photo, Every Size",
  description:
    "Resize one photo for Instagram, Facebook, X, LinkedIn, YouTube and more at once. Mark what matters, adjust single crops and save a ZIP. Nothing is uploaded.",
  tagline: "One photo in, every platform's size out, in a single ZIP.",
  category: "social",
  group: "previews",
  audiences: ["marketers", "small-business", "designers"],
  keywords: [
    "social media image resizer",
    "resize image for instagram",
    "resize photo for social media",
    "bulk social image sizes",
    "instagram story resizer",
    "resize image for facebook cover",
    "linkedin banner resizer",
    "resize for all platforms",
    "social media crop tool",
  ],
  icon: Images,
  related: [
    "social-image-size-guide",
    "fit-image-without-cropping",
    "image-resizer",
    "compress-image-to-size",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
