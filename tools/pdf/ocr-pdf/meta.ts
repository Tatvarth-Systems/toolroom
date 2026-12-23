import { ScanText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ocr-pdf",
  name: "OCR PDF",
  seoTitle: "OCR PDF: Make a Scanned PDF Searchable, English & Hindi",
  description:
    "Turn a scanned PDF into one you can search and copy from. Recognizes English and Hindi, turns sideways pages upright and works on your own device.",
  tagline: "Make scanned pages searchable and copy their text.",
  category: "pdf",
  group: "convert",
  audiences: ["students", "small-business", "finance", "educators"],
  keywords: [
    "ocr pdf",
    "make pdf searchable",
    "scanned pdf to text",
    "hindi ocr pdf",
    "extract text from scanned pdf",
    "searchable pdf converter",
    "ocr without uploading",
  ],
  icon: ScanText,
  related: ["pdf-to-text", "pdf-to-word", "images-to-pdf", "compress-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
