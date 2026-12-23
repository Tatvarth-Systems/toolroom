import { LayoutGrid } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-pages-per-sheet",
  name: "PDF Pages per Sheet",
  seoTitle: "PDF Pages per Sheet: Put 2, 4 or More on One Page",
  description:
    "Put 2, 4, 6, 9 or 16 PDF pages on one sheet to save paper, or fill a sheet with copies of one page. See each sheet before you print. No upload.",
  tagline: "Fit 2, 4 or 16 pages on each sheet of paper and print less.",
  category: "pdf",
  group: "print",
  audiences: ["students", "educators", "small-business"],
  keywords: [
    "pdf pages per sheet",
    "2 pages per sheet pdf",
    "4 pages on one page pdf",
    "print multiple pages on one sheet",
    "n-up pdf",
    "pdf slides handout",
    "4 in 1 pdf",
  ],
  icon: LayoutGrid,
  related: ["pdf-booklet-maker", "resize-pdf-pages", "crop-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
