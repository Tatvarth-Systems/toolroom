import { FileSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-type-checker",
  name: "File Type Checker",
  seoTitle: "File Type Checker: What Is This File Really?",
  description:
    "Check what a file really is before you open it. Finds apps and programs dressed up as PDFs or photos, double endings and macros. No upload, not opened.",
  tagline: "Check a file you don't trust before you open it.",
  category: "security",
  group: "safety-checks",
  audiences: ["small-business", "students"],
  keywords: [
    "file type checker",
    "what type of file is this",
    "check file before opening",
    "identify file type",
    "fake pdf checker",
    "apk scam file",
    "file signature checker",
    "magic number file checker",
    "double extension file",
  ],
  icon: FileSearch,
  related: [
    "suspicious-link-checker",
    "email-header-analyzer",
    "file-checksum",
    "mime-type-lookup",
    "file-metadata-viewer",
    "hex-viewer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
