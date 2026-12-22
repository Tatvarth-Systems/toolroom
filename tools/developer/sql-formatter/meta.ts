import { DatabaseZap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sql-formatter",
  name: "SQL Formatter",
  seoTitle: "SQL Formatter and Minifier for 13 Dialects",
  description:
    "Format or minify SQL for PostgreSQL, MySQL, SQL Server, Oracle, BigQuery and more. Keeps placeholders and hints. Your queries stay in your browser.",
  tagline: "Turn a one-line query into readable SQL, for the database you use.",
  category: "developer",
  group: "formatters",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "sql formatter",
    "sql beautifier",
    "format sql online",
    "sql pretty print",
    "sql minifier",
    "mysql formatter",
    "postgresql formatter",
    "t-sql formatter",
    "bigquery formatter",
  ],
  icon: DatabaseZap,
  related: ["csv-to-sql", "json-formatter", "string-escaper"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
