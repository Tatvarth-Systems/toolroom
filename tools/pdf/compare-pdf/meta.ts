import { FileDiff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compare-pdf",
  name: "Compare PDF",
  seoTitle: "Compare PDF Files: Find Every Difference",
  description:
    "Compare two versions of a PDF side by side. See added, removed and changed words, or differences in looks for scans and drawings. No upload.",
  tagline: "Find what changed between two versions of a document.",
  category: "pdf",
  group: "inspect",
  audiences: ["small-business", "writers", "designers"],
  keywords: [
    "compare pdf",
    "compare two pdf files",
    "pdf diff",
    "compare pdf online free",
    "find differences between two pdfs",
    "compare contracts",
    "pdf comparison tool",
  ],
  icon: FileDiff,
  related: ["diff-checker", "pdf-inspector", "pdf-to-text"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
