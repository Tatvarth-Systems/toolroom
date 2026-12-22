import { ArrowDownUp } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-transpose",
  name: "CSV Transpose",
  seoTitle: "Transpose CSV Online: Swap Rows and Columns",
  description:
    "Transpose a CSV or pasted spreadsheet cells: rows become columns and columns become rows. Works with large files and keeps every value. Runs in your browser.",
  tagline: "Turn rows into columns and columns into rows in one step.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "students", "small-business"],
  keywords: [
    "transpose csv",
    "swap rows and columns",
    "convert rows to columns",
    "convert columns to rows",
    "transpose data online",
    "flip table",
  ],
  icon: ArrowDownUp,
  related: ["csv-column-editor", "csv-viewer", "csv-cleaner"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
