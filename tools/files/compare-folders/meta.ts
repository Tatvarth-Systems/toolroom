import { FolderSync } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compare-folders",
  name: "Compare Folders",
  seoTitle: "Compare Two Folders Online and Check a Backup",
  description:
    "Compare two folders and see which files are missing, different or moved. Check whether a backup is complete, then save just what it lacks. No upload.",
  tagline: "Is the backup complete? See what is missing, changed or moved.",
  category: "files",
  group: "split-and-compare",
  audiences: ["small-business", "designers"],
  keywords: [
    "compare folders",
    "compare two folders",
    "folder comparison",
    "folder compare online",
    "check backup is complete",
    "find missing files between folders",
    "compare directories",
    "folder diff",
    "sync folders check",
  ],
  icon: FolderSync,
  related: [
    "compare-files",
    "duplicate-file-finder",
    "folder-size-analyzer",
    "folder-to-file-list",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
