import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-pivot-table",
  name: "CSV Pivot Table",
  seoTitle: "Pivot Table Online: Summarise CSV Data by Group",
  description:
    "Make a pivot table from CSV: group rows, then sum, count, average, min or max values, with an optional cross-tab and totals. No Excel, all in your browser.",
  tagline:
    "Totals, counts and averages by group, like a spreadsheet pivot table.",
  category: "data",
  group: "analysis",
  audiences: ["data-analysts", "small-business", "marketers", "finance"],
  keywords: [
    "pivot table online",
    "csv pivot table",
    "create pivot table without excel",
    "group by csv",
    "sum by category csv",
    "cross tab online",
    "summarize csv data",
  ],
  icon: Grid3x3,
  related: ["csv-profiler", "csv-chart-maker", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
