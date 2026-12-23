import { Stamp } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-watermark-to-pdf",
  name: "Add Watermark to PDF",
  seoTitle: "Add Watermark to PDF: Text or Logo, Free Online",
  description:
    "Put a text or logo watermark on a PDF. Set size, angle, strength and pages, once or as a pattern, with a live preview. Runs in your browser.",
  tagline: "Stamp DRAFT, a name or your logo across the pages.",
  category: "pdf",
  group: "edit",
  audiences: ["small-business", "designers", "educators"],
  keywords: [
    "add watermark to pdf",
    "watermark pdf",
    "pdf watermark online",
    "draft watermark pdf",
    "confidential watermark",
    "logo on pdf",
    "stamp pdf",
  ],
  icon: Stamp,
  related: [
    "id-card-watermark",
    "pdf-header-footer",
    "pdf-editor",
    "protect-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
