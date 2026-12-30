import { FileOutput } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "word-to-pdf",
  name: "Word to PDF",
  seoTitle: "Word to PDF: Convert DOCX in Your Browser, No Upload",
  description:
    "Turn a Word document into a PDF without uploading it. See every page first, with headers, tables and page numbers, then save. Free, no sign-up.",
  tagline: "Turn a .docx file into a PDF, with a preview of every page.",
  category: "pdf",
  group: "convert",
  audiences: [
    "students",
    "small-business",
    "writers",
    "educators",
    "job-seekers",
  ],
  keywords: [
    "word to pdf",
    "docx to pdf",
    "convert word to pdf",
    "doc to pdf offline",
    "word to pdf without upload",
    "docx viewer and pdf",
  ],
  icon: FileOutput,
  related: ["pdf-to-word", "markdown-to-pdf", "merge-pdf", "protect-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "beta",
});
