import { Sheet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-to-csv",
  name: "JSON to CSV",
  seoTitle: "JSON to CSV Converter: Flatten Nested JSON Free",
  description:
    "Convert JSON to CSV for Excel or Google Sheets. Flattens nested objects, handles arrays and finds the rows inside API responses. Runs in your browser.",
  tagline:
    "Flatten JSON records into spreadsheet columns, ready for Excel or Google Sheets.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "developers", "marketers"],
  keywords: [
    "json to csv",
    "convert json to csv",
    "json to excel",
    "nested json to csv",
    "flatten json to csv",
    "api response to csv",
    "json to spreadsheet",
  ],
  icon: Sheet,
  related: ["csv-to-json", "csv-viewer", "jsonl-to-json", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
