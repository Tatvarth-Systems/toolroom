import { FileDiff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "diff-checker",
  name: "Diff Checker",
  seoTitle: "Diff Checker: Compare Two Texts or Files Online",
  description:
    "Compare two texts, code files or drafts and see every changed line and word. View side by side or inline, ignore spacing and save a patch. No upload.",
  tagline: "Find every difference between two versions, down to the word.",
  category: "developer",
  group: "testers",
  audiences: ["developers", "writers", "students"],
  keywords: [
    "diff checker",
    "text compare",
    "compare two files",
    "compare text online",
    "text diff",
    "file diff",
    "code compare",
    "find difference between two texts",
    "diff online",
  ],
  icon: FileDiff,
  related: [
    "json-diff",
    "env-file-compare",
    "unicode-inspector",
    "compare-pdf",
    "compare-files",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
