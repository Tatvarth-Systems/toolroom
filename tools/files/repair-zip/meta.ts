import { Wrench } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "repair-zip",
  name: "Repair ZIP",
  seoTitle: "Repair ZIP Files Online: Rescue Files from a Broken ZIP",
  description:
    "Rescue the readable files from a damaged or cut-off ZIP. See which files are complete, partly there or lost. Runs in your browser, nothing is uploaded.",
  tagline: "Rescue what is still readable in a damaged or cut-off ZIP.",
  category: "files",
  group: "archives",
  audiences: ["small-business", "students"],
  keywords: [
    "repair zip",
    "fix corrupted zip",
    "zip file is invalid",
    "repair corrupt zip file",
    "recover zip",
    "damaged zip file",
    "unexpected end of archive",
    "broken zip",
    "end of central directory not found",
  ],
  icon: Wrench,
  related: [
    "zip-extractor",
    "archive-extractor",
    "file-checksum",
    "zip-creator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
