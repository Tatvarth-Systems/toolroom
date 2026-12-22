import { TableProperties } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-table-to-csv",
  name: "HTML Table to CSV",
  seoTitle: "HTML Table to CSV: Copy a Web Table to Excel",
  description:
    "Copy a table from any web page and get clean CSV or JSON. Handles merged cells and multi-row headers, and picks out tables from pasted HTML. No upload.",
  tagline:
    "Copy a table from a web page, paste it here, get CSV or JSON for your spreadsheet.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "marketers", "students"],
  keywords: [
    "html table to csv",
    "web table to excel",
    "copy table from website to excel",
    "html table to json",
    "extract table from html",
    "website table to csv",
  ],
  icon: TableProperties,
  related: ["csv-to-html-table", "csv-viewer", "csv-to-excel"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
