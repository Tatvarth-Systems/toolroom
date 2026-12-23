import { ScanLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tiff-to-jpg",
  name: "TIFF to JPG",
  seoTitle: "TIFF to JPG: Convert Scans with All Their Pages",
  description:
    "Convert TIF and TIFF files to JPG or PNG, one picture for each page of a scan. Reads fax, CMYK and compressed files, in your browser and without upload.",
  tagline: "Every page of a scan as its own picture.",
  category: "image",
  group: "convert",
  audiences: ["small-business", "finance", "students", "designers"],
  keywords: [
    "tiff to jpg",
    "tif to jpg",
    "convert tiff to jpg",
    "multi page tiff to jpg",
    "tiff to png",
    "tiff converter",
    "open tiff file",
    "scan to jpg",
  ],
  icon: ScanLine,
  related: [
    "images-to-pdf",
    "image-compressor",
    "png-to-jpg",
    "image-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
