import { Layers } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-flatten",
  name: "JSON Flatten",
  seoTitle: "Flatten JSON Online: Nested to Dot Notation and Back",
  description:
    "Flatten nested JSON into dot-notation keys like customer.address.city, or unflatten flat keys back into nested JSON. Choose the separator. In your browser.",
  tagline: "Turn nested JSON into flat dot-notation keys, and back again.",
  category: "data",
  group: "json",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "flatten json",
    "unflatten json",
    "json to dot notation",
    "dot notation to json",
    "flatten nested json",
    "json flattener online",
    "nested json to flat",
  ],
  icon: Layers,
  related: ["json-to-csv", "json-tree-viewer", "json-diff"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
