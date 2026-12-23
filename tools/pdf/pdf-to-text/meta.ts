import { FileType } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-to-text",
  name: "PDF to Text",
  seoTitle: "PDF to Text or Markdown, Free in Your Browser",
  description:
    "Get clean text or Markdown from a PDF: whole paragraphs instead of broken lines, columns read in order and headings kept. Nothing is uploaded.",
  tagline: "Take the words out of a PDF as clean text or Markdown.",
  category: "pdf",
  group: "convert",
  audiences: ["students", "writers", "developers", "educators"],
  keywords: [
    "pdf to text",
    "pdf to markdown",
    "extract text from pdf",
    "copy text from pdf",
    "convert pdf to txt",
    "pdf text extractor",
    "pdf to md for chatgpt",
  ],
  icon: FileType,
  related: [
    "ocr-pdf",
    "pdf-to-word",
    "pdf-to-excel",
    "remove-line-breaks",
    "kruti-dev-to-unicode",
    "compare-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
