import { GitCompareArrows } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-diff",
  name: "JSON Diff",
  seoTitle: "JSON Diff: Compare Two JSON Files Online",
  description:
    "Compare two JSON documents by structure, not text. Key order is ignored and list items can be matched by ID. See every change with its path. In your browser.",
  tagline:
    "See exactly what changed between two JSON responses, with the path to every change.",
  category: "data",
  group: "json",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "json diff",
    "compare json",
    "json compare online",
    "compare two json files",
    "json difference",
    "diff api responses",
    "json comparison ignore order",
  ],
  icon: GitCompareArrows,
  related: ["json-tree-viewer", "json-formatter", "json-flatten"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
