import { FileImage } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "images-to-pdf",
  name: "Images to PDF",
  seoTitle: "Images to PDF: JPG, PNG and Photos into One PDF",
  description:
    "Put JPG, PNG, WebP and other pictures into one PDF. Choose order, paper, margins and 1, 2 or 4 per page. Photos keep their quality and stay on your device.",
  tagline: "Turn photos and screenshots into one tidy PDF.",
  category: "pdf",
  group: "convert",
  audiences: ["students", "small-business", "educators", "job-seekers"],
  keywords: [
    "images to pdf",
    "jpg to pdf",
    "png to pdf",
    "photo to pdf",
    "combine pictures into one pdf",
    "screenshot to pdf",
    "convert image to pdf without losing quality",
  ],
  icon: FileImage,
  related: [
    "pdf-to-images",
    "ocr-pdf",
    "id-card-front-and-back",
    "merge-pdf",
    "combine-images",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
