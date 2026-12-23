import { PencilLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "batch-rename-files",
  name: "Batch Rename Files",
  seoTitle: "Batch Rename Files Online: Many Names at Once",
  description:
    "Rename many files at once with numbers, dates, or find and replace. See every new name first, then save a copy. Free, and your files are not uploaded.",
  tagline: "New names for hundreds of files, with a preview before you save.",
  category: "files",
  group: "organize",
  audiences: ["designers", "small-business"],
  keywords: [
    "batch rename files",
    "bulk rename files",
    "rename multiple files at once",
    "file renamer online",
    "mass rename photos",
    "rename photos by date taken",
    "add numbers to file names",
    "find and replace in file names",
    "rename files in sequence",
  ],
  icon: PencilLine,
  related: [
    "file-name-checker",
    "duplicate-file-finder",
    "folder-to-file-list",
    "zip-creator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
