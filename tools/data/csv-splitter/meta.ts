import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-splitter",
  name: "CSV Splitter",
  seoTitle: "CSV Splitter: Split a Large CSV into Smaller Files",
  description:
    "Split a large CSV into smaller files by row count, number of files or a column's values, with the header in each. Download one file or all as a ZIP. No upload.",
  tagline:
    "Break a big CSV into smaller files, keeping the header row in every one.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "csv splitter",
    "split large csv file",
    "split csv into multiple files",
    "split csv by rows",
    "split csv by column value",
    "csv file too large to import",
  ],
  icon: Scissors,
  related: ["csv-merger", "csv-viewer", "remove-duplicate-rows"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
