import { FileX } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "delete-pdf-pages",
  name: "Delete PDF Pages",
  seoTitle: "Delete Pages from a PDF Online, Free and Private",
  description:
    "Remove pages from a PDF by clicking them or typing page numbers. Deleted pages are really gone from the new file. Works in your browser, no sign-up.",
  tagline: "Remove the pages you don't want and save a clean copy.",
  category: "pdf",
  group: "organize",
  audiences: ["students", "small-business", "finance", "writers"],
  keywords: [
    "delete pages from pdf",
    "remove pages from pdf",
    "delete page in pdf",
    "remove last page pdf",
    "cut pages from pdf",
    "pdf page remover",
  ],
  icon: FileX,
  related: ["extract-pdf-pages", "reorder-pdf-pages", "split-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
