import { FileCode2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "xml-to-json",
  name: "XML to JSON",
  seoTitle: "XML to JSON Converter (and JSON to XML), Free",
  description:
    "Convert XML to JSON and JSON to XML in your browser. Keeps attributes, turns repeated tags into arrays and reports errors by line. Free, with no upload.",
  tagline:
    "Read XML feeds and exports as JSON, or build XML from JSON, in your browser.",
  category: "data",
  group: "converters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "xml to json",
    "json to xml",
    "xml to json converter",
    "convert xml to json",
    "xml parser online",
    "soap xml to json",
    "rss to json",
  ],
  icon: FileCode2,
  related: ["yaml-to-json", "json-to-csv", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
