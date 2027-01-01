import { FolderPlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "bulk-folder-creator",
  name: "Bulk Folder Creator",
  seoTitle: "Create Multiple Folders at Once from a List",
  description:
    "Create many folders at once from a pasted list or Excel column, with subfolders in each. Number them or use months. Save as a ZIP or right on your disk.",
  tagline: "Paste a list of names and get the folders, with subfolders.",
  category: "files",
  group: "organize",
  audiences: ["small-business", "educators", "hr-teams"],
  keywords: [
    "create multiple folders at once",
    "bulk folder creator",
    "create folders from excel",
    "create folders from list",
    "mass create folders",
    "folder structure generator",
    "make multiple subfolders",
    "create folder structure",
    "batch create folders",
  ],
  icon: FolderPlus,
  related: [
    "folder-to-file-list",
    "batch-rename-files",
    "file-name-checker",
    "zip-creator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
