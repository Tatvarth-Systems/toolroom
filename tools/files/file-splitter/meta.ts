import { SplitSquareHorizontal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-splitter",
  name: "File Splitter",
  seoTitle: "File Splitter: Split Large Files into Parts",
  description:
    "Split any large file into parts by size or number, for email, FAT32 sticks or upload limits. Handles gigabytes in your browser, with a check for joining.",
  tagline: "Cut a file of any size into parts that fit.",
  category: "files",
  group: "split-and-compare",
  audiences: ["developers", "small-business"],
  keywords: [
    "file splitter",
    "split large file",
    "split file into parts",
    "split file online",
    "cut file into pieces",
    "file too large for fat32",
    "split video file for sending",
    "split file by size",
    "001 file splitter",
  ],
  icon: SplitSquareHorizontal,
  related: ["file-joiner", "zip-splitter", "split-pdf", "csv-splitter"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
