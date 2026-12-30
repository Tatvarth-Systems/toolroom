import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "join-photo-and-signature",
  name: "Join Photo and Signature",
  seoTitle: "Join Photo and Signature in One Image, Below or Beside",
  description:
    "Put your photo and signature into one JPG, below or beside each other, at the pixels and KB your form asks for. Free, and both stay on your device.",
  tagline:
    "One picture with photo and signature, for forms with a single upload.",
  category: "image",
  group: "forms",
  audiences: ["students", "small-business", "job-seekers"],
  keywords: [
    "join photo and signature",
    "merge photo and signature",
    "photo and signature in one image",
    "combine photo with signature",
    "photo with signature below",
    "photo signature joiner",
  ],
  icon: Combine,
  related: [
    "exam-photo-resizer",
    "signature-resizer",
    "add-name-and-date-to-photo",
    "images-to-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
