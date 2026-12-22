import { Braces } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-to-typescript",
  name: "JSON to TypeScript",
  seoTitle: "JSON to TypeScript, Zod and Go Struct Converter",
  description:
    "Turn a JSON sample into TypeScript interfaces, a Zod schema or Go structs. Merges list items to find optional fields. Your data stays in your browser.",
  tagline: "Get types for an API response without writing them by hand.",
  category: "developer",
  group: "generators",
  audiences: ["developers"],
  keywords: [
    "json to typescript",
    "json to ts interface",
    "json to zod",
    "json to go struct",
    "json to typescript converter",
    "generate types from json",
    "json to type",
  ],
  icon: Braces,
  related: ["json-formatter", "json-schema-generator", "mock-data-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
