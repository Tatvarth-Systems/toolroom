import { BookOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-booklet-maker",
  name: "PDF Booklet Maker",
  seoTitle: "PDF Booklet Maker: Print a Booklet from Any PDF",
  description:
    "Turn any PDF into a booklet to print, fold and staple. Pages are put in the right order for you, also for one-sided printers and right-to-left books.",
  tagline: "Print, fold, staple: your PDF pages in booklet order.",
  category: "pdf",
  group: "print",
  audiences: ["students", "educators", "writers", "small-business"],
  keywords: [
    "pdf booklet maker",
    "print pdf as booklet",
    "booklet printing",
    "pdf to booklet",
    "a4 to a5 booklet",
    "saddle stitch pdf",
    "make a zine from pdf",
  ],
  icon: BookOpen,
  related: [
    "pdf-pages-per-sheet",
    "split-pdf-pages-in-half",
    "reorder-pdf-pages",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
