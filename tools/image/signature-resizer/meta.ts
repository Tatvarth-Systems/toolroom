import { Signature } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "signature-resizer",
  name: "Signature Resizer",
  seoTitle: "Signature Resizer: Exact Pixels and 10 to 20 KB",
  description:
    "Resize a signature to exact pixels and a file size such as 10 to 20 KB. Whitens gray paper, never cuts strokes off, and works fully in your browser.",
  tagline: "From a phone photo of your signature to the size the form accepts.",
  category: "image",
  group: "forms",
  audiences: ["students", "small-business", "finance", "job-seekers"],
  keywords: [
    "signature resizer",
    "signature resize 10kb to 20kb",
    "resize signature 140x60",
    "signature size for form",
    "signature compressor",
    "sign resize online",
    "signature 6cm x 2cm",
  ],
  icon: Signature,
  related: [
    "exam-photo-resizer",
    "signature-extractor",
    "sign-pdf",
    "join-photo-and-signature",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
