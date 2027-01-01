import { Images } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "photo-organizer",
  name: "Photo Organizer",
  seoTitle: "Sort Photos into Folders by Date Taken, Free",
  description:
    "Sort photos and videos into year and month folders by the date they were taken. Reads JPG, HEIC, most RAW and MP4, even WhatsApp names. Nothing is uploaded.",
  tagline: "Thousands of photos, sorted into folders by year and month.",
  category: "files",
  group: "organize",
  audiences: ["students", "designers"],
  keywords: [
    "photo organizer",
    "sort photos by date",
    "organize photos by date taken",
    "sort photos into folders",
    "photo sorter",
    "organize pictures by month",
    "sort images by exif date",
    "sort whatsapp photos by date",
    "organize videos by date",
  ],
  icon: Images,
  related: [
    "batch-rename-files",
    "duplicate-file-finder",
    "image-metadata-viewer",
    "image-compressor",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
