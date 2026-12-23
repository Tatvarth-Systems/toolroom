import { GalleryHorizontalEnd } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "reorder-pdf-pages",
  name: "Reorder PDF Pages",
  seoTitle: "Reorder PDF Pages: Drag, Rotate, Duplicate, Reverse",
  description:
    "Drag PDF pages into a new order, then rotate, duplicate, delete or reverse them and add empty pages. A full page organiser that runs in your browser.",
  tagline:
    "Drag pages into order, and turn, copy, remove or add some on the way.",
  category: "pdf",
  group: "organize",
  audiences: ["students", "educators", "small-business", "writers"],
  keywords: [
    "reorder pdf pages",
    "rearrange pdf pages",
    "organize pdf",
    "move pages in pdf",
    "reverse pdf page order",
    "duplicate pdf page",
    "add blank page to pdf",
  ],
  icon: GalleryHorizontalEnd,
  related: ["merge-pdf", "rotate-pdf", "delete-pdf-pages"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
