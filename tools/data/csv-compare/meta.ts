import { GitCompareArrows } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-compare",
  name: "CSV Compare",
  seoTitle: "Compare Two CSV Files: Find Added, Removed and Changed",
  description:
    "Compare two versions of a CSV by an ID column: see added, removed and changed rows with each edited cell highlighted. Export the changes, all in your browser.",
  tagline:
    "See exactly which rows and cells changed between two versions of a file.",
  category: "data",
  group: "analysis",
  audiences: ["data-analysts", "developers", "small-business", "finance"],
  keywords: [
    "compare two csv files",
    "csv diff",
    "csv compare online",
    "find differences between two excel files",
    "compare price list",
    "spreadsheet diff",
    "what changed in csv",
  ],
  icon: GitCompareArrows,
  related: [
    "csv-join",
    "json-diff",
    "diff-checker",
    "gstr-2b-reconciliation",
    "bank-reconciliation",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
