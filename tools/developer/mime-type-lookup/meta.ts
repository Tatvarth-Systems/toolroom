import { FileQuestion } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mime-type-lookup",
  name: "MIME Type Lookup",
  seoTitle: "MIME Type Lookup: Find a Type or Identify a File",
  description:
    "Find the MIME type for any common file extension, or drop a file to see what it really is by its contents. Files stay on your device.",
  tagline:
    "Find the right Content-Type, or learn what an unknown file really is.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "mime type lookup",
    "mime types list",
    "content type",
    "file type checker",
    "what is this file",
    "identify file type",
    "xlsx mime type",
    "file extension to mime type",
    "magic number file",
  ],
  icon: FileQuestion,
  related: [
    "base64-encoder",
    "file-checksum",
    "http-status-codes",
    "file-type-checker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
