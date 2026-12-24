import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-splitter",
  name: "Image Splitter",
  seoTitle: "Image Splitter: Cut a Picture into a Grid or Strips",
  description:
    "Cut a picture into any grid, such as 2 × 2 or 3 × 3, or into strips of a set height. All pieces come numbered in one ZIP, split in your browser with no upload.",
  tagline: "Cut one picture into a grid or into strips.",
  category: "image",
  group: "combine",
  audiences: ["marketers", "designers", "developers", "educators"],
  keywords: [
    "image splitter",
    "split image into parts",
    "split image into grid",
    "cut image into pieces",
    "photo grid 3x3",
    "split picture for poster",
    "split long screenshot",
    "slice image",
  ],
  icon: Grid3x3,
  related: [
    "combine-images",
    "image-cropper",
    "carousel-splitter",
    "instagram-grid-maker",
    "images-to-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-24",
  status: "stable",
});
