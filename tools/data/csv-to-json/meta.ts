import { FileJson } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-json",
  name: "CSV to JSON",
  seoTitle: "CSV to JSON Converter: Free, Private, No Upload",
  description:
    "Convert CSV or TSV to JSON in your browser. Typed numbers, nested objects from dotted headers and line-by-line error reports. Free, with no upload.",
  tagline:
    "Turn spreadsheet rows into a JSON array, with types and nesting you control.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "developers"],
  keywords: [
    "csv to json",
    "convert csv to json",
    "csv to json converter",
    "tsv to json",
    "excel csv to json",
    "csv to json array",
    "spreadsheet to json",
  ],
  icon: FileJson,
  related: ["json-to-csv", "csv-viewer", "jsonl-to-json", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
