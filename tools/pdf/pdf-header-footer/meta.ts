import { PanelTop } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-header-footer",
  name: "PDF Header and Footer",
  seoTitle: "Add Header and Footer to PDF Online Free",
  description:
    "Add a header and footer to a PDF: title, date, file name and page numbers in six places on every page. Free, with a preview, in your browser.",
  tagline: "Put a title, date, file name or page number on every page.",
  category: "pdf",
  group: "edit",
  audiences: ["small-business", "educators", "writers"],
  keywords: [
    "add header to pdf",
    "add footer to pdf",
    "pdf header and footer",
    "add date to pdf",
    "add text to every page of pdf",
    "letterhead pdf",
    "add file name to pdf",
  ],
  icon: PanelTop,
  related: [
    "add-page-numbers-to-pdf",
    "add-watermark-to-pdf",
    "bates-numbering",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
