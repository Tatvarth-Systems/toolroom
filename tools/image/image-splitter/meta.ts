import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-splitter",
  name: "Image Splitter",
  seoTitle: "Image Splitter: Cut a Picture into a Grid or Carousel",
  description:
    "Cut a picture into a 3 × 3 grid, a swipeable carousel or strips of a set height. All pieces come numbered in one ZIP, split in your browser with no upload.",
  tagline: "Cut one picture into a grid, a carousel or strips.",
  category: "image",
  group: "combine",
  audiences: ["marketers", "designers", "developers", "educators"],
  keywords: [
    "image splitter",
    "split image into parts",
    "instagram grid maker",
    "cut image into pieces",
    "photo grid 3x3",
    "carousel splitter",
    "split long screenshot",
    "slice image",
  ],
  icon: Grid3x3,
  related: [
    "combine-images",
    "image-cropper",
    "collage-maker",
    "images-to-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
