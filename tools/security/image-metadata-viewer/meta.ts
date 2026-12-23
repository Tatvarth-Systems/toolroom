import { ScanEye } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "image-metadata-viewer",
  name: "Image Metadata Viewer",
  seoTitle: "EXIF Viewer: See the Location and Data in a Photo",
  description:
    "See what a photo gives away: where and when it was taken, with which phone, and whether it says it was made with AI. Read on your device, not uploaded.",
  tagline: "Find out what a photo tells about you before you share it.",
  category: "security",
  group: "privacy",
  audiences: ["marketers", "designers"],
  keywords: [
    "exif viewer",
    "image metadata viewer",
    "photo metadata viewer",
    "where was this photo taken",
    "photo location finder",
    "check photo gps",
    "heic exif viewer",
    "ai image metadata checker",
    "png metadata viewer",
  ],
  icon: ScanEye,
  related: [
    "image-metadata-remover",
    "blur-image",
    "file-checksum",
    "file-encryption",
    "file-metadata-viewer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
