import { Grid3x3 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-excel",
  name: "CSV to Excel",
  seoTitle: "CSV to Excel Converter: CSV or JSON to XLSX, Free",
  description:
    "Convert CSV, TSV or JSON to an Excel .xlsx file in your browser. Combine several files as sheets, keep leading zeros and get real numbers and dates.",
  tagline: "Turn CSV or JSON into a proper Excel workbook, one sheet per file.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "csv to excel",
    "csv to xlsx",
    "convert csv to excel",
    "json to excel",
    "json to xlsx",
    "tsv to excel",
    "combine csv files into excel sheets",
    "csv leading zeros excel",
  ],
  icon: Grid3x3,
  related: ["excel-to-csv", "json-to-csv", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
