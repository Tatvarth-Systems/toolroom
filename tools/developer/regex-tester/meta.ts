import { Regex } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "regex-tester",
  name: "Regex Tester",
  seoTitle: "Regex Tester: Test and Explain Regular Expressions",
  description:
    "Test a regular expression as you type. See matches and groups, try replace and split, and read what each part means in plain English. Nothing is uploaded.",
  tagline:
    "See what a pattern matches, why it does, and what a replacement would change.",
  category: "developer",
  group: "testers",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "regex tester",
    "regular expression tester",
    "regex checker",
    "test regex online",
    "javascript regex tester",
    "regex explainer",
    "regex replace",
    "regex match",
    "regexp tester",
  ],
  icon: Regex,
  related: ["string-escaper", "diff-checker", "unicode-inspector"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
