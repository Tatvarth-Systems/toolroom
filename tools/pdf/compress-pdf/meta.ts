import { FileArchive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compress-pdf",
  name: "Compress PDF",
  seoTitle: "Compress PDF Online Without Losing Readable Text",
  description:
    "Make a PDF smaller and compare it with the original before you save. Text stays sharp and searchable, and the file never leaves your browser.",
  tagline: "Shrink a PDF, and see the difference before you save it.",
  category: "pdf",
  group: "compress",
  audiences: [
    "students",
    "small-business",
    "finance",
    "marketers",
    "job-seekers",
  ],
  keywords: [
    "compress pdf",
    "reduce pdf size",
    "pdf compressor",
    "make pdf smaller",
    "shrink pdf",
    "compress pdf without losing quality",
    "pdf size kam karna",
  ],
  icon: FileArchive,
  related: [
    "compress-pdf-to-size",
    "pdf-size-analyzer",
    "grayscale-pdf",
    "compress-word-document",
    "zip-splitter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
