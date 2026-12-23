import { PackageOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "archive-extractor",
  name: "Archive Extractor",
  seoTitle: "Archive Extractor: Open 7z, RAR, TAR.GZ, ISO Online",
  description:
    "Open almost any archive in your browser: 7z, RAR, TAR.GZ, ISO, CAB, ZIP and more. See what is inside and take out what you need. Nothing is uploaded.",
  tagline: "Open almost any archive and take out the files you need.",
  category: "files",
  group: "archives",
  audiences: ["developers", "small-business", "students"],
  keywords: [
    "archive extractor",
    "extract archive online",
    "open tar.gz file",
    "extract iso online",
    "open cab file",
    "unpack archive",
    "decompress file",
    "extract tar.xz",
    "open gz file",
    "archive opener",
  ],
  icon: PackageOpen,
  related: [
    "zip-extractor",
    "rar-extractor",
    "7z-extractor",
    "archive-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
