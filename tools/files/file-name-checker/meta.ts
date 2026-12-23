import { FileWarning } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-name-checker",
  name: "File Name Checker",
  seoTitle: "File Name Checker for Windows and OneDrive",
  description:
    "Find file names and paths that Windows, OneDrive or SharePoint refuse: forbidden characters, reserved names, long paths. Get corrected names, free.",
  tagline: "Finds names that stop a sync or a copy, and suggests better ones.",
  category: "files",
  group: "organize",
  audiences: ["small-business", "designers"],
  keywords: [
    "file name checker",
    "invalid file name characters",
    "onedrive invalid file names",
    "sharepoint file name restrictions",
    "path too long checker",
    "onedrive file name won't sync",
    "illegal characters in file name",
    "file path length checker",
    "windows reserved file names",
  ],
  icon: FileWarning,
  related: [
    "batch-rename-files",
    "folder-to-file-list",
    "slug-generator",
    "zip-creator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
