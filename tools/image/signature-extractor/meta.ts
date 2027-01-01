import { PenLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "signature-extractor",
  name: "Signature Extractor",
  seoTitle: "Extract Signature from Photo: Transparent PNG, Free",
  description:
    "Turn a photo of your signature into a transparent PNG for letters, PDFs and invoices. Removes paper and shadows in your browser, with no upload.",
  tagline: "Your signature without the paper, ready to put on any document.",
  category: "image",
  group: "forms",
  audiences: ["small-business", "finance", "job-seekers"],
  keywords: [
    "signature extractor",
    "extract signature from photo",
    "transparent signature png",
    "signature background remover",
    "remove paper from signature",
    "digital signature image",
    "signature to png",
  ],
  icon: PenLine,
  related: [
    "sign-pdf",
    "signature-resizer",
    "join-photo-and-signature",
    "transparent-background-maker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
