import { ListTree } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "jsonl-to-json",
  name: "JSON Lines to JSON",
  seoTitle: "JSONL to JSON Converter (NDJSON), Both Ways",
  description:
    "Convert JSON Lines (JSONL, NDJSON) to a JSON array and back. Bad lines are listed by number instead of stopping the whole file. Runs in your browser.",
  tagline:
    "Turn one-object-per-line files into a JSON array, or a JSON array into JSON Lines.",
  category: "data",
  group: "converters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "jsonl to json",
    "json to jsonl",
    "ndjson to json",
    "json lines converter",
    "convert jsonl",
    "jsonl viewer",
    "newline delimited json",
  ],
  icon: ListTree,
  related: ["csv-to-json", "json-to-csv", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
