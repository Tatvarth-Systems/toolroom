import { FileArchive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "7z-extractor",
  name: "7z Extractor",
  seoTitle: "7z Extractor: Open 7z Files Online on Mac or Phone",
  description:
    "Open 7z files in your browser on a Mac, phone or locked-down PC. Handles passwords, hidden file names and .7z.001 parts. Nothing is uploaded or installed.",
  tagline: "Open 7z files on any device, without installing 7-Zip.",
  category: "files",
  group: "archives",
  audiences: ["students", "developers"],
  keywords: [
    "7z extractor",
    "open 7z file",
    "extract 7z online",
    "7zip online",
    "un7z",
    "7z file on mac",
    "7z opener",
    "7z on iphone",
    "7z.001",
    "7z password",
  ],
  icon: FileArchive,
  related: [
    "archive-extractor",
    "rar-extractor",
    "archive-converter",
    "zip-extractor",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
