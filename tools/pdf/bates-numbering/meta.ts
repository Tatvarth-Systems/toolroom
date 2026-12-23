import { ListOrdered } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "bates-numbering",
  name: "Bates Numbering",
  seoTitle: "Bates Numbering Online: Stamp PDF Pages Free",
  description:
    "Put Bates numbers on one or many PDFs: prefix, suffix, digits and start number, counting on from file to file. With a CSV list. No upload.",
  tagline: "Number every page of many files in one unbroken count.",
  category: "pdf",
  group: "edit",
  audiences: ["small-business", "finance"],
  keywords: [
    "bates numbering",
    "bates stamp",
    "bates numbering pdf",
    "bates numbering online free",
    "legal page numbering",
    "document production numbering",
    "number multiple pdfs",
  ],
  icon: ListOrdered,
  related: ["add-page-numbers-to-pdf", "pdf-header-footer", "merge-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
