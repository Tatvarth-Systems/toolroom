import { FilePlus2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "dummy-file-generator",
  name: "Dummy File Generator",
  seoTitle: "Dummy File Generator: Test Files of Any Size",
  description:
    "Make test files of an exact size: PDF, JPG, PNG, ZIP, TXT or raw data, from a few bytes to 10 GB. Test upload limits with one byte less or more.",
  tagline: "Files of exactly the size you need, for testing uploads.",
  category: "files",
  group: "split-and-compare",
  audiences: ["developers", "designers"],
  keywords: [
    "dummy file generator",
    "test file generator",
    "create file of specific size",
    "generate large file",
    "sample pdf 5mb",
    "10mb test file",
    "random file generator",
    "upload limit test file",
    "dummy pdf download",
  ],
  icon: FilePlus2,
  related: [
    "file-splitter",
    "file-type-checker",
    "mock-data-generator",
    "placeholder-image-generator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
