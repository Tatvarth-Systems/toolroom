import { FileCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-checksum",
  name: "File Checksum Calculator",
  seoTitle: "File Checksum Calculator: Verify SHA-256 and MD5",
  description:
    "Calculate the SHA-256, SHA-512, SHA-1 or MD5 checksum of a file and compare it with the published one. Any file size, read on your device, no upload.",
  tagline:
    "Check that a download is complete and unchanged, without the command line.",
  category: "security",
  group: "hashing",
  audiences: ["developers"],
  keywords: [
    "file checksum",
    "sha256 checksum",
    "checksum calculator",
    "verify checksum",
    "md5 checksum",
    "file hash",
    "check sha256 of file",
    "sha256sum online",
    "md5 file hash",
  ],
  icon: FileCheck,
  related: [
    "hash-generator",
    "mime-type-lookup",
    "compare-files",
    "duplicate-file-finder",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
