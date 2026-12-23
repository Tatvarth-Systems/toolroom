import { RotateCw } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rotate-pdf",
  name: "Rotate PDF",
  seoTitle: "Rotate PDF Pages and Save Them the Right Way Up",
  description:
    "Turn all pages of a PDF or only the sideways ones, and save the file so it opens the right way up everywhere. No quality loss, no upload, no sign-up.",
  tagline: "Turn sideways or upside-down pages, and keep them that way.",
  category: "pdf",
  group: "organize",
  audiences: ["students", "small-business", "educators"],
  keywords: [
    "rotate pdf",
    "rotate pdf and save",
    "turn pdf pages",
    "pdf upside down",
    "rotate one page in pdf",
    "sideways scan fix",
    "pdf landscape to portrait",
  ],
  icon: RotateCw,
  related: ["reorder-pdf-pages", "delete-pdf-pages", "merge-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
