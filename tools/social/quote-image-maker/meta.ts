import { Quote } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "quote-image-maker",
  name: "Quote Image Maker",
  seoTitle: "Quote Image Maker: One Quote or a Whole List at Once",
  description:
    "Turn quotes into pictures for Instagram, Pinterest, LinkedIn or stories. Paste one or a whole list, choose a look and save them all. No watermark.",
  tagline: "Paste one quote or forty, and get a picture for each.",
  category: "social",
  group: "images",
  audiences: ["writers", "marketers", "educators"],
  keywords: [
    "quote image maker",
    "quote maker",
    "quote generator image",
    "text to image quote",
    "instagram quote maker",
    "bulk quote maker",
    "testimonial image maker",
    "quote card maker",
    "picture quotes maker",
  ],
  icon: Quote,
  related: [
    "social-image-maker",
    "linkedin-carousel-maker",
    "fancy-text-generator",
    "social-image-resizer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
