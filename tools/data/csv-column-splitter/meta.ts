import { Columns3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-column-splitter",
  name: "CSV Column Splitter",
  seoTitle: "Split a CSV Column: Text to Columns Online",
  description:
    "Split one CSV column into several, like Excel's Text to Columns: at a comma or any separator, at fixed positions, or full names into first and last. No upload.",
  tagline:
    "Split addresses, codes or full names in one column into separate columns.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "split column csv",
    "text to columns online",
    "split full name into first and last",
    "split address into columns",
    "split csv column by delimiter",
    "separate first and last name",
  ],
  icon: Columns3,
  related: ["csv-column-editor", "csv-cleaner", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
