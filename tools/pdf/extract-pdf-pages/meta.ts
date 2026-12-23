import { FileOutput } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "extract-pdf-pages",
  name: "Extract PDF Pages",
  seoTitle: "Extract Pages from a PDF: Save Only What You Need",
  description:
    "Click the pages you want, or type 1-3, 7, and save them as a new PDF or one file per page. Odd and even pages in one click. Nothing is uploaded.",
  tagline: "Pick pages from a PDF and save them as a new file.",
  category: "pdf",
  group: "organize",
  audiences: ["students", "small-business", "finance", "educators"],
  keywords: [
    "extract pages from pdf",
    "save one page of a pdf",
    "pull pages out of pdf",
    "extract odd pages pdf",
    "extract even pages pdf",
    "copy pages from pdf",
  ],
  icon: FileOutput,
  related: ["split-pdf", "delete-pdf-pages", "merge-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
