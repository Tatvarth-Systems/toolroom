import { FilePenLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-to-word",
  name: "PDF to Word",
  seoTitle: "PDF to Word: Editable DOCX, Made in Your Browser",
  description:
    "Turn a PDF into a Word file you can edit, with headings, lists, tables and pictures. Check the result before you download. No upload, no sign-up.",
  tagline: "Turn a PDF into a .docx file that you can edit.",
  category: "pdf",
  group: "convert",
  audiences: [
    "small-business",
    "students",
    "writers",
    "educators",
    "job-seekers",
  ],
  keywords: [
    "pdf to word",
    "pdf to docx",
    "convert pdf to word",
    "edit pdf in word",
    "pdf to word without upload",
    "pdf to editable text",
  ],
  icon: FilePenLine,
  related: [
    "ocr-pdf",
    "word-to-pdf",
    "pdf-to-text",
    "pdf-to-excel",
    "compress-word-document",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "beta",
});
