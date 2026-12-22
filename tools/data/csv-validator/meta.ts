import { ShieldCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-validator",
  name: "CSV Validator",
  seoTitle: "CSV Validator: Check a CSV File for Errors Online",
  description:
    "Check a CSV file before importing it: wrong field counts, broken quotes, duplicate headers, blank lines, encoding damage and formulas, with line numbers.",
  tagline:
    "Find what will make an import fail, with the line number of every problem.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "developers", "small-business"],
  keywords: [
    "csv validator",
    "validate csv file",
    "csv lint",
    "check csv for errors",
    "csv import error",
    "wrong number of columns csv",
    "csv injection check",
  ],
  icon: ShieldCheck,
  related: ["csv-cleaner", "csv-encoding-fixer", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
