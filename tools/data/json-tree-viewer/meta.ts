import { ListTree } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-tree-viewer",
  name: "JSON Tree Viewer",
  seoTitle: "JSON Viewer Online: Collapsible Tree, Search, Paths",
  description:
    "View JSON as a collapsible tree. Search keys and values, copy the JSONPath of any node and see lists of records as a table. Private, in your browser.",
  tagline:
    "Find your way around a big API response and copy the path to any value.",
  category: "data",
  group: "json",
  featured: true,
  audiences: ["developers", "data-analysts"],
  keywords: [
    "json viewer",
    "json tree viewer",
    "json viewer online",
    "view json file",
    "json explorer",
    "find json path of a value",
    "open json file online",
  ],
  icon: ListTree,
  related: ["json-formatter", "jsonpath-tester", "json-to-csv"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
