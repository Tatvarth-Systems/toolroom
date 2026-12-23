import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-to-images",
  name: "PDF to Images",
  seoTitle: "PDF to JPG, PNG or WebP in Your Browser",
  description:
    "Save PDF pages as JPG, PNG or WebP at 72 to 600 dpi, one by one or joined into a long picture. No watermark, no page limit, no upload.",
  tagline: "Save PDF pages as sharp JPG, PNG or WebP pictures.",
  category: "pdf",
  group: "convert",
  audiences: ["marketers", "designers", "small-business", "educators"],
  keywords: [
    "pdf to jpg",
    "pdf to png",
    "pdf to image",
    "convert pdf to jpeg 300 dpi",
    "pdf to webp",
    "pdf to one long image",
    "save pdf page as picture",
  ],
  icon: Images,
  related: ["images-to-pdf", "extract-images-from-pdf", "crop-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
