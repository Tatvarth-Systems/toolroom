import { FolderDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "zip-extractor",
  name: "ZIP Extractor",
  seoTitle: "ZIP Extractor: Open ZIP Files Online, No Upload",
  description:
    "Open a ZIP file in your browser, see what is inside and take out all of it or a single file. Works with passwords and garbled names. Nothing is uploaded.",
  tagline: "Look inside a ZIP and take out only the files you need.",
  category: "files",
  group: "archives",
  audiences: ["students", "small-business"],
  keywords: [
    "zip extractor",
    "unzip files online",
    "open zip file",
    "extract zip",
    "unzip online",
    "zip file opener",
    "zip viewer",
    "extract one file from zip",
    "unzip password protected zip",
  ],
  icon: FolderDown,
  related: [
    "zip-creator",
    "zip-password-remover",
    "zip-splitter",
    "file-type-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
