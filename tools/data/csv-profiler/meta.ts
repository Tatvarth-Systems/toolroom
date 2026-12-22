import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-profiler",
  name: "CSV Profiler",
  seoTitle: "CSV Profiler: Column Statistics and Data Quality",
  description:
    "Profile a CSV file: type, fill rate, distinct values, min, max, mean, median and outliers for every column, plus data-quality notes. Private, in your browser.",
  tagline:
    "See what every column holds, how complete it is and what looks wrong.",
  category: "data",
  group: "analysis",
  featured: true,
  audiences: ["data-analysts", "developers", "small-business"],
  keywords: [
    "csv profiler",
    "data profiling tool",
    "csv column statistics",
    "csv summary statistics",
    "data quality check csv",
    "analyze csv online",
    "csv descriptive statistics",
  ],
  icon: ScanSearch,
  related: ["csv-viewer", "csv-validator", "csv-pivot-table"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
