import { FileDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "markdown-to-pdf",
  name: "Markdown to PDF",
  seoTitle: "Markdown to PDF: Clean Pages from .md Files",
  description:
    "Turn Markdown into a well set PDF with real text, page numbers, a contents list and page breaks. Opens .md files with their pictures, in your browser.",
  tagline: "Turn notes and READMEs into neatly set pages.",
  category: "pdf",
  group: "convert",
  audiences: ["developers", "writers", "students"],
  keywords: [
    "markdown to pdf",
    "md to pdf",
    "convert markdown to pdf",
    "readme to pdf",
    "markdown pdf with page numbers",
    "markdown page break",
  ],
  icon: FileDown,
  related: ["markdown-editor", "word-to-pdf", "pdf-to-text", "merge-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
