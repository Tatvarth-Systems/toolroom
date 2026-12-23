import { Layers2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "merge-front-and-back-scans",
  name: "Merge Front and Back Scans",
  seoTitle: "Merge Front and Back Scans into One PDF in Order",
  description:
    "Scanned all fronts, then all backs? Put both runs into one PDF in the right order, even when the backs came out reversed. Free and in your browser.",
  tagline: "Put two one-sided scans together as a two-sided document.",
  category: "pdf",
  group: "print",
  audiences: ["small-business", "finance", "students", "educators"],
  keywords: [
    "merge front and back scans",
    "interleave pdf pages",
    "combine odd and even pages pdf",
    "collate scanned pages",
    "duplex scan without duplex scanner",
    "alternate pages pdf",
  ],
  icon: Layers2,
  related: ["remove-blank-pages", "ocr-pdf", "merge-pdf", "reorder-pdf-pages"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
