import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "merge-pdf",
  name: "Merge PDF",
  seoTitle: "Merge PDF Files Online, Free and Without Uploading",
  description:
    "Combine PDF files into one in the order you want, and pick the pages to take from each. Keeps links, bookmarks and form fields. Runs in your browser.",
  tagline:
    "Join several PDFs into one file, in your order, with only the pages you need.",
  category: "pdf",
  group: "organize",
  audiences: [
    "students",
    "small-business",
    "finance",
    "educators",
    "job-seekers",
  ],
  keywords: [
    "merge pdf",
    "combine pdf",
    "join pdf files",
    "pdf merger",
    "merge pdf without uploading",
    "combine two pdfs into one",
    "pdf jodna",
  ],
  icon: Combine,
  related: [
    "split-pdf",
    "reorder-pdf-pages",
    "add-page-numbers-to-pdf",
    "protect-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
