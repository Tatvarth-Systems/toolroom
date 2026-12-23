import { Eraser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-blank-pages",
  name: "Remove Blank Pages from PDF",
  seoTitle: "Remove Blank Pages from a PDF Automatically",
  description:
    "Find the empty pages in a scanned PDF and take them out in one go. Ignores specks and page numbers if you like, and lets you check before saving.",
  tagline: "Find empty pages in a scan, check them and take them out.",
  category: "pdf",
  group: "print",
  audiences: ["small-business", "finance", "students", "educators"],
  keywords: [
    "remove blank pages from pdf",
    "delete empty pages pdf",
    "blank page remover",
    "remove white pages from scanned pdf",
    "detect blank pages in pdf",
  ],
  icon: Eraser,
  related: ["delete-pdf-pages", "merge-front-and-back-scans", "compress-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
