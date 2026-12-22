import { Sparkles } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-cleaner",
  name: "CSV Cleaner",
  seoTitle: "CSV Cleaner: Trim Spaces, Fix Dates and Numbers",
  description:
    "Clean messy CSV data in your browser: trim spaces, remove hidden characters and empty rows, find and replace, and standardise names, dates, amounts and phones.",
  tagline:
    "Tidy a messy export in one pass: spaces, hidden characters, case, dates and amounts.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "marketers"],
  keywords: [
    "csv cleaner",
    "clean csv data",
    "trim spaces in csv",
    "remove empty rows csv",
    "convert dates to yyyy-mm-dd",
    "remove non printable characters",
    "standardize data online",
    "data cleaning tool",
  ],
  icon: Sparkles,
  related: ["remove-duplicate-rows", "csv-validator", "csv-column-splitter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
