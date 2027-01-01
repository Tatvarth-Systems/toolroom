import { Signature } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sign-pdf",
  name: "Sign PDF",
  seoTitle: "Sign PDF Online Free: Draw, Type or Add a Signature",
  description:
    "Sign a PDF in your browser. Draw your signature, type it or use a photo, then place it with a date or initials. Nothing is uploaded or stored.",
  tagline: "Draw, type or photograph your signature and put it on the page.",
  category: "pdf",
  group: "edit",
  audiences: ["small-business", "finance", "students", "job-seekers"],
  keywords: [
    "sign pdf",
    "sign pdf online",
    "add signature to pdf",
    "electronic signature pdf",
    "draw signature",
    "esign pdf free",
    "signature on pdf",
    "put signature in pdf",
  ],
  icon: Signature,
  related: ["fill-pdf-form", "pdf-editor", "merge-pdf", "protect-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
