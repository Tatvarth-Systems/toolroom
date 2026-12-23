import { SquareSplitHorizontal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "split-pdf-pages-in-half",
  name: "Split PDF Pages in Half",
  seoTitle: "Split PDF Pages in Half: Two-Page Scans to Single",
  description:
    "Turn scans of an open book into single pages. Set where to cut, skip the cover, or put a scanned booklet back in reading order. Free, in your browser.",
  tagline: "Cut two-page scans down the middle and get single pages.",
  category: "pdf",
  group: "print",
  audiences: ["students", "educators", "writers"],
  keywords: [
    "split pdf pages in half",
    "split two page scan",
    "separate book scan into single pages",
    "cut pdf page in half vertically",
    "a3 to a4 pdf split",
    "split double page pdf",
  ],
  icon: SquareSplitHorizontal,
  related: [
    "rotate-pdf",
    "reorder-pdf-pages",
    "merge-front-and-back-scans",
    "crop-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
