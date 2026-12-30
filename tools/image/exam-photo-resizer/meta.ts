import { GraduationCap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "exam-photo-resizer",
  name: "Exam Photo Resizer",
  seoTitle: "Exam Photo and Signature Resizer: UPSC, SSC, IBPS, NTA, GATE",
  description:
    "Resize photo and signature for UPSC, SSC, IBPS, JEE, NEET, CUET, UGC-NET and GATE forms, to the pixels and KB of the official notice. Nothing is uploaded.",
  tagline:
    "Photo, signature and thumb scans in the exact size your exam form wants.",
  category: "image",
  group: "forms",
  audiences: ["students", "educators", "job-seekers"],
  keywords: [
    "exam photo resizer",
    "photo resize for upsc",
    "ssc signature resize",
    "ibps photo size",
    "neet photo resize 10kb to 200kb",
    "gate photo and signature size",
    "photo and signature resizer",
  ],
  icon: GraduationCap,
  related: [
    "signature-resizer",
    "add-name-and-date-to-photo",
    "compress-image-to-size",
    "images-to-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
