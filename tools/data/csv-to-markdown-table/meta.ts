import { Table } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-markdown-table",
  name: "CSV to Markdown Table",
  seoTitle: "CSV to Markdown Table Generator (and ASCII, Jira)",
  description:
    "Convert CSV or cells copied from Excel into a Markdown table, an ASCII or Unicode text table, or Jira and Confluence markup. Free and in your browser.",
  tagline:
    "Paste spreadsheet cells, get a neat Markdown, ASCII or Jira table to paste anywhere.",
  category: "data",
  group: "converters",
  audiences: ["developers", "writers", "data-analysts"],
  keywords: [
    "csv to markdown table",
    "markdown table generator",
    "excel to markdown table",
    "ascii table generator",
    "csv to ascii table",
    "jira table markup",
    "confluence table from csv",
  ],
  icon: Table,
  related: ["csv-to-html-table", "csv-viewer", "csv-to-json"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
