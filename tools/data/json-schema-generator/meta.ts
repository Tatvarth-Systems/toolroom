import { FileJson } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-schema-generator",
  name: "JSON Schema Generator",
  seoTitle: "JSON Schema Generator: Create a Schema from JSON",
  description:
    "Generate a JSON Schema from sample JSON: types, required fields, nested objects and formats like email and date-time. Draft 2020-12 or 07. In your browser.",
  tagline: "Paste real JSON and get a JSON Schema that describes it.",
  category: "data",
  group: "json",
  audiences: ["developers"],
  keywords: [
    "json schema generator",
    "json to json schema",
    "generate json schema from json",
    "infer json schema",
    "json schema online",
    "create json schema",
    "json schema draft 2020-12",
  ],
  icon: FileJson,
  related: ["json-tree-viewer", "json-formatter", "jsonpath-tester"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
