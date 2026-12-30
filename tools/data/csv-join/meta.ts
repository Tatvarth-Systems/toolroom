import { Merge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-join",
  name: "CSV Join",
  seoTitle: "Join Two CSV Files Online: VLOOKUP Without Excel",
  description:
    "Join two CSV files on a shared column, like VLOOKUP or a SQL join. Keep every row, only matches, or find rows missing from the other file. In your browser.",
  tagline:
    "Bring columns from one file into another by a shared ID, like VLOOKUP.",
  category: "data",
  group: "analysis",
  featured: true,
  audiences: [
    "data-analysts",
    "small-business",
    "marketers",
    "developers",
    "finance",
  ],
  keywords: [
    "join csv files",
    "vlookup online",
    "merge two csv files by column",
    "vlookup without excel",
    "csv left join",
    "match two lists",
    "find missing rows between two files",
  ],
  icon: Merge,
  related: ["csv-compare", "csv-merger", "remove-duplicate-rows"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
