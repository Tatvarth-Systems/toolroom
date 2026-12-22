import { FileCode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "yaml-to-json",
  name: "YAML to JSON",
  seoTitle: "YAML to JSON Converter (and JSON to YAML), Free",
  description:
    "Convert YAML to JSON and JSON to YAML in your browser. Handles anchors, merge keys and multiple documents, with errors shown by line. No upload.",
  tagline:
    "Convert config files between YAML and JSON in either direction, with clear errors.",
  category: "data",
  group: "converters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "yaml to json",
    "json to yaml",
    "yaml to json converter",
    "convert yaml to json",
    "yml to json",
    "yaml validator",
    "openapi yaml to json",
  ],
  icon: FileCode,
  related: ["json-formatter", "xml-to-json", "csv-to-json"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
