import { ScanLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-dpi-changer",
  name: "Image DPI Changer",
  seoTitle: "Change Image DPI to 300 Without Losing Quality",
  description:
    "Set the DPI of JPG and PNG files to 300, 200, 96 or any number. Pixels and quality stay untouched, many files at once, and nothing leaves your device.",
  tagline: "Write 300 DPI into a picture without recompressing it.",
  category: "image",
  group: "resize-and-crop",
  audiences: ["designers", "students", "writers"],
  keywords: [
    "image dpi changer",
    "change dpi to 300",
    "convert image to 300 dpi",
    "dpi converter",
    "set dpi of jpg",
    "increase dpi of image",
    "png dpi changer",
    "check image dpi",
  ],
  icon: ScanLine,
  related: [
    "print-size-calculator",
    "image-resizer",
    "image-metadata-viewer",
    "signature-resizer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
