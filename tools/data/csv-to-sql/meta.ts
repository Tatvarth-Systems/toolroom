import { Database } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-sql",
  name: "CSV to SQL",
  seoTitle: "CSV to SQL Converter: INSERT and CREATE TABLE",
  description:
    "Turn CSV into SQL INSERT and CREATE TABLE statements for MySQL, PostgreSQL, SQLite or SQL Server, with column types detected. Runs in your browser.",
  tagline:
    "Generate CREATE TABLE and INSERT statements from a CSV for four databases.",
  category: "data",
  group: "converters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "csv to sql",
    "csv to sql insert",
    "csv to mysql",
    "csv to postgresql",
    "csv to sqlite",
    "generate insert statements from csv",
    "csv to create table",
  ],
  icon: Database,
  related: ["csv-to-json", "excel-to-csv", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
