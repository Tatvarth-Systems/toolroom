import { Quote } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "string-escaper",
  name: "String Escape and Unescape",
  seoTitle: "String Escape and Unescape: JSON, JS, SQL, Regex, Bash",
  description:
    "Escape or unescape a string for JSON, JavaScript, Python, SQL, regex, Bash, PowerShell or CSV. Paste text and get a safe literal, all in your browser.",
  tagline:
    "Make text safe to paste into JSON, code, SQL, a regex or a shell command.",
  category: "developer",
  group: "encoders",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "string escape",
    "string unescape",
    "json escape",
    "json unescape",
    "escape quotes",
    "javascript string escape",
    "regex escape",
    "sql escape single quote",
    "bash escape string",
  ],
  icon: Quote,
  related: ["json-formatter", "html-entity-encoder", "regex-tester"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
