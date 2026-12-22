import { ListOrdered } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-column-editor",
  name: "CSV Column Editor",
  seoTitle: "CSV Column Editor: Reorder, Rename, Delete, Merge",
  description:
    "Choose, reorder, rename, remove and merge CSV columns in your browser. Rename every header to snake_case in one click and download a file that fits your import.",
  tagline:
    "Reshape a CSV to fit an import: pick, reorder, rename and join columns.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "developers", "small-business"],
  keywords: [
    "csv column editor",
    "reorder csv columns",
    "rename csv headers",
    "delete columns from csv",
    "merge two columns csv",
    "combine first and last name columns",
    "csv headers to snake case",
  ],
  icon: ListOrdered,
  related: ["csv-column-splitter", "csv-cleaner", "csv-merger"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
