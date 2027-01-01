import { ChartColumnBig } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-chart-maker",
  name: "CSV Chart Maker",
  seoTitle: "CSV to Chart: Free Bar, Line and Pie Chart Maker",
  description:
    "Turn CSV data into a bar, column, line, pie or scatter chart. Sum or average by group, add titles and download a PNG or SVG. Free, private, in your browser.",
  tagline:
    "Make a clean bar, line, pie or scatter chart from CSV and save it as an image.",
  category: "data",
  group: "analysis",
  featured: true,
  audiences: ["data-analysts", "small-business", "marketers", "students"],
  keywords: [
    "csv to chart",
    "chart maker online",
    "bar graph maker",
    "line graph from csv",
    "pie chart maker",
    "scatter plot online",
    "make graph from data",
  ],
  icon: ChartColumnBig,
  related: [
    "csv-pivot-table",
    "csv-profiler",
    "excel-to-csv",
    "gantt-chart-maker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
