import { Table2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-viewer",
  name: "CSV Viewer",
  seoTitle: "CSV Viewer: Open CSV Files Online Without Excel",
  description:
    "Open CSV and TSV files as a sortable, searchable table in your browser, with column stats and export of filtered rows. Free, fast and never uploaded.",
  tagline:
    "Open any CSV as a fast, sortable table and see what each column holds.",
  category: "data",
  group: "viewers",
  audiences: ["data-analysts", "small-business", "students"],
  keywords: [
    "csv viewer",
    "open csv file online",
    "csv file viewer",
    "view csv without excel",
    "tsv viewer",
    "large csv viewer",
    "csv reader",
  ],
  icon: Table2,
  related: ["csv-to-json", "csv-delimiter-converter", "json-to-csv"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
  featured: true,
});
