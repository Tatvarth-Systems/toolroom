import { ImageDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "extract-images-from-pdf",
  name: "Extract Images from PDF",
  seoTitle: "Extract Images from PDF in Original Quality",
  description:
    "Pull the photos and logos out of a PDF as separate files. JPEGs are copied without losing quality and transparent logos stay transparent. No upload.",
  tagline: "Save the photos and logos inside a PDF as they were put in.",
  category: "pdf",
  group: "convert",
  audiences: ["designers", "marketers", "writers"],
  keywords: [
    "extract images from pdf",
    "save pictures from pdf",
    "get photos out of pdf",
    "pdf image extractor",
    "extract logo from pdf",
    "download images from pdf original quality",
  ],
  icon: ImageDown,
  related: ["pdf-to-images", "images-to-pdf", "pdf-size-analyzer"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
