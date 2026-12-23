import { Layers2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "flatten-pdf",
  name: "Flatten PDF",
  seoTitle: "Flatten PDF: Lock Form Fields and Comments",
  description:
    "Make form fields, comments, highlights and drawings a fixed part of the page. Text stays selectable, or turn pages into pictures. Free, no upload.",
  tagline: "Turn fields, comments and drawings into plain page content.",
  category: "pdf",
  group: "edit",
  audiences: ["small-business", "educators", "designers"],
  keywords: [
    "flatten pdf",
    "flatten pdf online",
    "flatten pdf form",
    "make pdf not editable",
    "flatten pdf comments",
    "flatten pdf for printing",
    "lock pdf form fields",
  ],
  icon: Layers2,
  related: ["fill-pdf-form", "pdf-editor", "protect-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
