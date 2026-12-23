import { CopyCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "duplicate-file-finder",
  name: "Duplicate File Finder",
  seoTitle: "Duplicate File Finder: Find Copies in Folders",
  description:
    "Find duplicate files in your folders by content, even under other names. Choose what to keep and save a clean copy. Nothing is installed or uploaded.",
  tagline: "Finds the same file twice, whatever it is called.",
  category: "files",
  group: "organize",
  audiences: ["students", "small-business"],
  keywords: [
    "duplicate file finder",
    "find duplicate files",
    "find duplicate photos",
    "duplicate finder online",
    "remove duplicate files",
    "compare files by content",
    "duplicate files in folder",
    "free up disk space",
    "duplicate photo finder",
  ],
  icon: CopyCheck,
  related: [
    "folder-size-analyzer",
    "batch-rename-files",
    "remove-duplicate-lines",
    "file-checksum",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
