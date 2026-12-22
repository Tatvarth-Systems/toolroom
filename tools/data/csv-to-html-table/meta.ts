import { Code } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-html-table",
  name: "CSV to HTML Table",
  seoTitle: "CSV to HTML Table Generator: Clean, Accessible Code",
  description:
    "Turn CSV or spreadsheet cells into clean HTML table code with a header, caption, class and optional inline styles. Preview it and copy, in your browser.",
  tagline:
    "Get clean, accessible <table> code from CSV or cells copied from a spreadsheet.",
  category: "data",
  group: "converters",
  audiences: ["developers", "writers", "marketers"],
  keywords: [
    "csv to html table",
    "html table generator",
    "excel to html table",
    "convert csv to html",
    "spreadsheet to html table",
    "html table code from csv",
  ],
  icon: Code,
  related: ["csv-to-markdown-table", "html-table-to-csv", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
