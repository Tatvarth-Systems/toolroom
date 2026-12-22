import { CodeXml } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "xml-formatter",
  name: "XML Formatter",
  seoTitle: "XML Formatter, Validator and Minifier Online",
  description:
    "Format, validate or minify XML in your browser. Errors show the line and how to fix them. Text, comments and CDATA are kept exactly as they were.",
  tagline:
    "Indent XML, check that it is well formed, or squeeze it onto one line.",
  category: "developer",
  group: "formatters",
  audiences: ["developers"],
  keywords: [
    "xml formatter",
    "xml beautifier",
    "xml validator",
    "pretty print xml",
    "xml minifier",
    "format xml online",
    "soap xml formatter",
    "xml viewer",
  ],
  icon: CodeXml,
  related: ["xml-to-json", "html-formatter", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
