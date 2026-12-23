import { Archive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rar-extractor",
  name: "RAR Extractor",
  seoTitle: "RAR Extractor: Open RAR Files Online Without WinRAR",
  description:
    "Open RAR files in your browser without WinRAR. Works with RAR 4 and 5, passwords, hidden names and archives in several parts. Nothing is uploaded.",
  tagline: "Open RAR files without installing anything, even in several parts.",
  category: "files",
  group: "archives",
  audiences: ["students", "small-business"],
  keywords: [
    "rar extractor",
    "open rar file",
    "unrar online",
    "extract rar",
    "rar opener",
    "rar file on mac",
    "open rar without winrar",
    "rar password",
    "part1.rar",
    "unrar multi part",
  ],
  icon: Archive,
  related: ["rar-to-zip", "archive-extractor", "7z-extractor", "zip-extractor"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
