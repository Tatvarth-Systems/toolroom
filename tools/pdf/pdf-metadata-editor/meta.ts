import { FileCog } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-metadata-editor",
  name: "PDF Metadata Editor",
  seoTitle: "PDF Metadata Editor: View, Change, Remove",
  description:
    "See and edit the title, author, dates and program names stored in a PDF, or remove them all, with names in comments and camera data. No upload.",
  tagline: "See what a PDF says about you, then change it or take it out.",
  category: "pdf",
  group: "security",
  audiences: ["writers", "small-business", "marketers"],
  keywords: [
    "pdf metadata editor",
    "remove metadata from pdf",
    "edit pdf properties",
    "change pdf title",
    "change pdf author",
    "pdf metadata viewer",
    "remove author from pdf",
    "change pdf creation date",
  ],
  icon: FileCog,
  related: [
    "redact-pdf",
    "pdf-inspector",
    "image-metadata-remover",
    "office-metadata-remover",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
