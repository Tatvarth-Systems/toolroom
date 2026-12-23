import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "split-pdf",
  name: "Split PDF",
  seoTitle: "Split PDF by Pages, Ranges, Bookmarks or File Size",
  description:
    "Split a PDF into separate files: every page, every few pages, your own ranges, by chapter bookmarks or by a size limit in MB. Free, in your browser.",
  tagline: "Cut a PDF into smaller files by pages, chapters or a size limit.",
  category: "pdf",
  group: "organize",
  audiences: ["students", "small-business", "educators", "finance"],
  keywords: [
    "split pdf",
    "separate pdf pages",
    "split pdf by size",
    "split pdf into multiple files",
    "split pdf by bookmarks",
    "divide pdf",
    "save each pdf page separately",
  ],
  icon: Scissors,
  related: [
    "split-pdf-by-text",
    "extract-pdf-pages",
    "merge-pdf",
    "delete-pdf-pages",
    "zip-splitter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
