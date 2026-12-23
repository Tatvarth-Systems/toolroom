import { FileDiff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compare-files",
  name: "Compare Files",
  seoTitle: "Compare Two Files Online: Are They Identical?",
  description:
    "Check whether two files are identical, byte by byte. See where they differ, spot cut-off downloads and line ending changes. Any file type, no upload.",
  tagline: "Same or not? Compares every byte of two files.",
  category: "files",
  group: "split-and-compare",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "compare files",
    "compare two files",
    "check if two files are identical",
    "binary file compare",
    "file comparison online",
    "compare files byte by byte",
    "hex compare",
    "file difference checker",
    "are two files the same",
  ],
  icon: FileDiff,
  related: ["compare-folders", "diff-checker", "file-checksum", "compare-pdf"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
