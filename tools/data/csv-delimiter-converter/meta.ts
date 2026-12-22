import { ArrowRightLeft } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-delimiter-converter",
  name: "CSV Delimiter Converter",
  seoTitle: "CSV Delimiter Converter: Comma, Semicolon, Tab (TSV)",
  description:
    "Change a CSV file's separator between comma, semicolon, tab and pipe, convert CSV to TSV and back, and fix quoting and line endings. Private, in your browser.",
  tagline:
    "Switch between comma, semicolon, tab and pipe without breaking quoted cells.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "small-business", "developers"],
  keywords: [
    "csv delimiter converter",
    "change csv delimiter",
    "comma to semicolon csv",
    "semicolon to comma csv",
    "csv to tsv",
    "tsv to csv",
    "pipe delimited to csv",
    "excel semicolon csv",
  ],
  icon: ArrowRightLeft,
  related: ["csv-to-json", "csv-viewer", "json-to-csv"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
