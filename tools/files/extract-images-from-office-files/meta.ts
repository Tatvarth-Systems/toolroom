import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "extract-images-from-office-files",
  name: "Extract Images from Office Files",
  seoTitle: "Extract Images from Word, PowerPoint and Excel",
  description:
    "Save all pictures from Word, PowerPoint or Excel files at their original size. See each one with its slide or sheet, choose, and download. No upload.",
  tagline: "Get the original pictures out of documents and slides.",
  category: "files",
  group: "office",
  audiences: ["designers", "marketers"],
  keywords: [
    "extract images from word",
    "extract images from powerpoint",
    "save pictures from pptx",
    "extract images from docx",
    "get images out of excel",
    "download all images from word document",
    "extract photos from powerpoint",
    "docx image extractor",
  ],
  icon: Images,
  related: [
    "extract-images-from-pdf",
    "compress-powerpoint",
    "batch-rename-files",
    "image-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
