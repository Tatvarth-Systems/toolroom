import { ListTree } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "folder-to-file-list",
  name: "Folder to File List",
  seoTitle: "Export a Folder's File List to Excel or CSV",
  description:
    "Turn the contents of a folder into a list for Excel, CSV or print, with names, sizes, dates and subfolders. No commands needed, and nothing is uploaded.",
  tagline: "The contents of a folder as a table, a tree or a printed page.",
  category: "files",
  group: "organize",
  audiences: ["small-business", "finance"],
  keywords: [
    "folder to excel",
    "list files in folder",
    "export file names to excel",
    "copy file names from folder",
    "directory listing to excel",
    "print folder contents",
    "file list generator",
    "folder tree generator",
    "list of files csv",
  ],
  icon: ListTree,
  related: [
    "folder-size-analyzer",
    "batch-rename-files",
    "csv-to-excel",
    "file-name-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
