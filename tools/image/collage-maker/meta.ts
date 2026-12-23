import { LayoutDashboard } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "collage-maker",
  name: "Collage Maker",
  seoTitle: "Photo Collage Maker: Free, No Watermark, No Upload",
  description:
    "Arrange up to 24 photos on one picture. Pick a layout, drag photos into place, set gaps and corners, and save for posts, stories or print. No watermark.",
  tagline: "Arrange your photos on one picture, for posts or print.",
  category: "image",
  group: "combine",
  audiences: ["marketers", "small-business", "students", "educators"],
  keywords: [
    "collage maker",
    "photo collage",
    "picture collage online",
    "photo grid maker",
    "collage without watermark",
    "make a collage of photos",
    "instagram collage",
    "4x6 photo collage",
  ],
  icon: LayoutDashboard,
  related: [
    "combine-images",
    "fit-image-without-cropping",
    "add-border-to-image",
    "add-text-to-image",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
