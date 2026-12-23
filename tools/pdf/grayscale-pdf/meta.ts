import { Contrast } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "grayscale-pdf",
  name: "Grayscale PDF",
  seoTitle: "Convert PDF to Grayscale and Keep Text Selectable",
  description:
    "Turn a color PDF gray for cheaper printing. Text stays text, and every page is checked for leftover color. Works in your browser without uploading.",
  tagline: "Take the color out of a PDF and keep its text selectable.",
  category: "pdf",
  group: "compress",
  audiences: ["students", "small-business", "educators", "writers"],
  keywords: [
    "grayscale pdf",
    "pdf to black and white",
    "convert pdf to grayscale",
    "color pdf to black and white",
    "print pdf without color",
    "remove color from pdf",
  ],
  icon: Contrast,
  related: ["compress-pdf", "pdf-size-analyzer", "remove-blank-pages"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
