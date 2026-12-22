import { ListCollapse } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "list-converter",
  name: "List Converter",
  seoTitle: "List Converter: Column to Comma List, SQL IN and JSON",
  description:
    "Convert a column of values into a comma-separated list, an SQL IN list or a JSON array, or split a list back into lines. Free and in your browser.",
  tagline:
    "Turn a column into a comma list, SQL IN list or JSON array, and back.",
  category: "text",
  group: "lines-and-lists",
  audiences: ["developers", "data-analysts", "marketers", "small-business"],
  keywords: [
    "column to comma separated list",
    "comma separated list converter",
    "convert column to comma list",
    "comma separated to new line",
    "sql in list generator",
    "list to json array",
    "excel column to comma list",
    "add quotes to list",
  ],
  icon: ListCollapse,
  related: ["add-prefix-and-suffix", "find-and-replace", "csv-to-sql"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
