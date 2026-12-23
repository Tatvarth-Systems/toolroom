import { UserX } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "office-metadata-remover",
  name: "Office Metadata Remover",
  seoTitle: "Remove Author and Metadata from Word, Excel, PPT",
  description:
    "See the author, comments, tracked changes and hidden details in Word, Excel and PowerPoint files, then save a clean copy. Works without uploading.",
  tagline: "See what a document tells about you, and take it out.",
  category: "files",
  group: "office",
  audiences: ["small-business", "writers"],
  keywords: [
    "remove metadata from word",
    "remove author from word document",
    "docx metadata remover",
    "remove personal information from excel",
    "remove comments from word",
    "anonymize word document",
    "remove author from powerpoint",
    "office document inspector online",
  ],
  icon: UserX,
  related: [
    "image-metadata-remover",
    "pdf-metadata-editor",
    "unprotect-excel-sheet",
    "compress-word-document",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
