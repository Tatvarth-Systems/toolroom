import { FileArchive } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "zip-creator",
  name: "ZIP Creator",
  seoTitle: "Create a ZIP File Online from Files and Folders",
  description:
    "Make a ZIP file from files and whole folders in your browser. Keeps subfolders and dates, leaves out hidden system files and uploads nothing.",
  tagline: "Pack files and folders into one ZIP that opens everywhere.",
  category: "files",
  group: "archives",
  audiences: ["students", "small-business"],
  keywords: [
    "zip creator",
    "create zip file",
    "make a zip file online",
    "zip files online",
    "compress files to zip",
    "folder to zip",
    "zip a folder",
    "combine files into zip",
    "file compressor",
  ],
  icon: FileArchive,
  related: [
    "password-protect-zip",
    "zip-splitter",
    "zip-extractor",
    "image-compressor",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
