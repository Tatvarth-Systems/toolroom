import { Braces } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "json-formatter",
  name: "JSON Formatter",
  seoTitle: "JSON Formatter and Validator: Beautify or Minify JSON",
  description:
    "Free JSON formatter and validator. Beautify, minify and sort JSON, with clear error messages that point to the exact line. Runs privately in your browser.",
  tagline:
    "Beautify, validate and minify JSON with errors pinpointed to the line.",
  category: "developer",
  group: "formatters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "json formatter",
    "json validator",
    "json beautifier",
    "json pretty print",
    "minify json",
    "json lint",
    "format json online",
  ],
  icon: Braces,
  related: [],
  addedAt: "2026-12-12",
  updatedAt: "2026-12-12",
  status: "stable",
  featured: true,
});
