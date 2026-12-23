import { FileImage } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "jpg-to-png",
  name: "JPG to PNG",
  seoTitle: "JPG to PNG Converter: No Further Quality Loss",
  description:
    "Convert JPG or JPEG photos to PNG so that editing and saving costs no more quality. Many files at once, right in your browser, with nothing uploaded.",
  tagline: "Freeze a photo as it is, before you edit it further.",
  category: "image",
  group: "convert",
  audiences: ["designers", "students", "developers", "writers"],
  keywords: [
    "jpg to png",
    "convert jpg to png",
    "jpeg to png",
    "jpg to png converter",
    "photo to png",
    "bulk jpg to png",
  ],
  icon: FileImage,
  related: [
    "png-to-jpg",
    "webp-to-png",
    "image-resizer",
    "transparent-background-maker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
