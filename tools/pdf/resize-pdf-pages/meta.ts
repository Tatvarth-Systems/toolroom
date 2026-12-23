import { Scaling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "resize-pdf-pages",
  name: "Resize PDF Pages",
  seoTitle: "Resize PDF Pages: Change to A4, Letter or Own Size",
  description:
    "Change the page size of a PDF to A4, Letter, A5 or your own size, or add margins for notes and binding. Links and form fields keep working. No upload.",
  tagline: "Change the paper size or add margins, and keep links and forms.",
  category: "pdf",
  group: "print",
  audiences: ["small-business", "students", "educators", "designers"],
  keywords: [
    "resize pdf pages",
    "change pdf page size",
    "pdf to a4 size",
    "letter to a4 pdf",
    "add margins to pdf",
    "a4 to letter pdf",
    "scale pdf pages",
  ],
  icon: Scaling,
  related: ["crop-pdf", "pdf-pages-per-sheet", "pdf-header-footer"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
