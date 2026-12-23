import { FilePenLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-editor",
  name: "PDF Editor",
  seoTitle: "PDF Editor: Add Text, Pictures and Shapes to a PDF",
  description:
    "Edit a PDF in your browser: add text, pictures, ticks, highlights, shapes and drawings, or replace a line of text. No account and no upload.",
  tagline: "Write, draw, highlight and place pictures on any page.",
  category: "pdf",
  group: "edit",
  audiences: ["students", "small-business", "educators"],
  keywords: [
    "pdf editor",
    "edit pdf online",
    "free pdf editor",
    "add text to pdf",
    "write on pdf",
    "highlight pdf",
    "add image to pdf",
    "replace text in pdf",
  ],
  icon: FilePenLine,
  related: ["sign-pdf", "fill-pdf-form", "add-watermark-to-pdf", "redact-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
  featured: true,
});
