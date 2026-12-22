import { DatabaseZap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mock-data-generator",
  name: "Mock Data Generator",
  seoTitle: "Mock Data Generator: Test CSV, JSON and SQL Data",
  description:
    "Generate realistic test data with names, emails, addresses, PIN codes, PAN, GSTIN and more. Export CSV, JSON or SQL for up to 50,000 rows, in your browser.",
  tagline:
    "Realistic fake customers, orders and invoices for testing, in Indian or global formats.",
  category: "data",
  group: "generators",
  featured: true,
  audiences: ["developers", "data-analysts", "students"],
  keywords: [
    "mock data generator",
    "fake data generator",
    "test data generator",
    "random csv generator",
    "dummy data for testing",
    "fake indian names and addresses",
    "sample gstin for testing",
    "generate sql insert test data",
  ],
  icon: DatabaseZap,
  related: ["csv-to-sql", "json-schema-generator", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
