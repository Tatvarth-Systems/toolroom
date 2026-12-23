import { ImageOff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-metadata-remover",
  name: "Image Metadata Remover",
  seoTitle: "Remove EXIF Data and Location from Photos, No Upload",
  description:
    "Remove GPS location, dates, camera details and other hidden data from JPG, PNG, WebP and HEIC photos. Many at once, no quality loss, nothing uploaded.",
  tagline: "Take the location and other hidden data out of your photos.",
  category: "security",
  group: "privacy",
  audiences: ["small-business", "marketers"],
  keywords: [
    "remove exif data",
    "exif remover",
    "remove metadata from photo",
    "remove location from photo",
    "strip exif",
    "metadata remover",
    "heic metadata remover",
    "remove gps from image",
    "remove ai metadata",
  ],
  icon: ImageOff,
  related: [
    "image-metadata-viewer",
    "blur-image",
    "file-encryption",
    "file-checksum",
    "pdf-metadata-editor",
    "office-metadata-remover",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
