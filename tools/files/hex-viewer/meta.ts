import { Binary } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hex-viewer",
  name: "Hex Viewer",
  seoTitle: "Hex Viewer Online: Open and Search Large Files",
  description:
    "Look at the raw bytes of any file as hex and text. Search text or bytes, jump to an offset, read numbers and copy parts. Opens huge files, no upload.",
  tagline: "See the bytes of any file, however large.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["developers", "students"],
  keywords: [
    "hex viewer",
    "hex viewer online",
    "online hex reader",
    "view file in hex",
    "binary file viewer",
    "open bin file",
    "hex dump online",
    "large file hex viewer",
    "search hex in file",
  ],
  icon: Binary,
  related: [
    "file-metadata-viewer",
    "compare-files",
    "file-type-checker",
    "text-to-binary",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
