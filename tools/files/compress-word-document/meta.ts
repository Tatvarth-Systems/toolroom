import { FileText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compress-word-document",
  name: "Compress Word Document",
  seoTitle: "Compress Word Document: Reduce DOCX File Size",
  description:
    "Reduce the size of a Word document with photos or scans. Pictures are fitted to the page, and the text and layout stay the same. Free, without uploading.",
  tagline: "Word file too big? Fit its photos to the page.",
  category: "files",
  group: "office",
  audiences: ["students", "small-business", "job-seekers"],
  keywords: [
    "compress word document",
    "compress docx",
    "reduce word file size",
    "word document too large",
    "shrink docx",
    "make word document smaller",
    "docx compressor",
    "compress images in word",
  ],
  icon: FileText,
  related: [
    "compress-powerpoint",
    "extract-images-from-office-files",
    "word-to-pdf",
    "office-metadata-remover",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
