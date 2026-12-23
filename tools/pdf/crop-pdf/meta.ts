import { Crop } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "crop-pdf",
  name: "Crop PDF",
  seoTitle: "Crop PDF: Cut Margins Off PDF Pages Online",
  description:
    "Crop PDF pages by dragging a box, typing millimeters or trimming white margins on all pages at once. Text and links stay. Works in your browser.",
  tagline: "Cut off margins and edges, on every page or just one.",
  category: "pdf",
  group: "print",
  audiences: ["students", "writers", "designers"],
  keywords: [
    "crop pdf",
    "crop pdf online",
    "trim pdf margins",
    "remove white margins from pdf",
    "cut pdf page",
    "crop pdf pages",
    "crop pdf free",
  ],
  icon: Crop,
  related: [
    "resize-pdf-pages",
    "split-pdf-pages-in-half",
    "shipping-label-cropper",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
