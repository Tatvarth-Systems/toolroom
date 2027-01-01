import { CopyMinus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-duplicate-rows",
  name: "Remove Duplicate Rows",
  seoTitle: "Remove Duplicate Rows from CSV Online, Free",
  description:
    "Remove duplicate rows from a CSV or spreadsheet by whole row or by key columns like email or phone. Ignore case and spaces, see what was removed. No upload.",
  tagline:
    "Find and remove duplicate rows by the whole row or by columns such as email or phone.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "remove duplicate rows",
    "remove duplicates from csv",
    "csv deduplicate",
    "find duplicate rows",
    "remove duplicate emails",
    "dedupe contact list",
    "excel remove duplicates online",
  ],
  icon: CopyMinus,
  related: [
    "csv-cleaner",
    "phone-number-formatter",
    "csv-merger",
    "csv-viewer",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
