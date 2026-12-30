import { Crosshair } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "jsonpath-tester",
  name: "JSONPath Tester",
  seoTitle: "JSONPath Tester: Evaluate JSONPath Online",
  description:
    "Test JSONPath expressions against your JSON and see matching values and paths as you type. Filters, wildcards and recursive search. Runs in your browser.",
  tagline: "Write a JSONPath query and see what it matches as you type.",
  category: "data",
  group: "json",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "jsonpath tester",
    "jsonpath online",
    "jsonpath evaluator",
    "json path finder",
    "jsonpath filter example",
    "query json online",
    "jsonpath cheat sheet",
  ],
  icon: Crosshair,
  related: ["json-tree-viewer", "json-formatter", "json-diff"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
