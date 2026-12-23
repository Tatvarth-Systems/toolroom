import { ChartBarBig } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "folder-size-analyzer",
  name: "Folder Size Analyzer",
  seoTitle: "Folder Size Analyzer: See What Takes Up Space",
  description:
    "See which folders, files and file types fill your disk. Drop a folder, click through its subfolders and list the largest files. Free, with no install.",
  tagline: "Shows where the gigabytes went, folder by folder.",
  category: "files",
  group: "organize",
  audiences: ["small-business", "developers"],
  keywords: [
    "folder size analyzer",
    "folder size checker",
    "what is taking up space",
    "find large files",
    "disk space analyzer online",
    "largest files in folder",
    "show folder sizes",
    "storage analyzer",
    "folder size calculator",
  ],
  icon: ChartBarBig,
  related: [
    "duplicate-file-finder",
    "folder-to-file-list",
    "image-compressor",
    "zip-creator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
