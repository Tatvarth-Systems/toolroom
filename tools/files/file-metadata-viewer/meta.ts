import { FileText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-metadata-viewer",
  name: "File Metadata Viewer",
  seoTitle: "File Metadata Viewer: Video, Audio, PDF, Office",
  description:
    "See the metadata of any file: who wrote a document, how long a video is, which codec it has, what an archive holds. Save it as CSV. Nothing is uploaded.",
  tagline: "See what a file says about itself, from author to codec.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["small-business", "data-analysts", "writers"],
  keywords: [
    "file metadata viewer",
    "metadata viewer online",
    "video metadata viewer",
    "check video codec",
    "mp4 metadata",
    "mp3 tag viewer",
    "document properties viewer",
    "who created this file",
    "epub metadata viewer",
  ],
  icon: FileText,
  related: [
    "hex-viewer",
    "image-metadata-viewer",
    "office-metadata-remover",
    "file-type-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
