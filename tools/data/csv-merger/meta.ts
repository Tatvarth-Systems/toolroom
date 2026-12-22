import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-merger",
  name: "CSV Merger",
  seoTitle: "Merge CSV Files Online: Combine Into One CSV",
  description:
    "Combine several CSV files into one, matching columns by header name even when their order or spelling differs. Adds a source file column. Nothing is uploaded.",
  tagline:
    "Combine many CSV exports into one file, with columns matched by name.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "merge csv files",
    "combine csv files",
    "join multiple csv files into one",
    "append csv files",
    "merge csv with different columns",
    "combine monthly reports",
  ],
  icon: Combine,
  related: ["csv-splitter", "remove-duplicate-rows", "csv-column-editor"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
