import { FileCog } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "toml-to-json",
  name: "TOML to JSON",
  seoTitle: "TOML to JSON Converter and Validator (Both Ways)",
  description:
    "Convert TOML to JSON or JSON to TOML in your browser. Shows errors by line, keeps large numbers exact and handles dates, tables and arrays of tables.",
  tagline:
    "Convert config files such as Cargo.toml and pyproject.toml to JSON, and back.",
  category: "developer",
  group: "formatters",
  audiences: ["developers"],
  keywords: [
    "toml to json",
    "json to toml",
    "toml converter",
    "toml validator",
    "toml parser online",
    "pyproject.toml to json",
    "cargo.toml to json",
  ],
  icon: FileCog,
  related: ["yaml-to-json", "json-formatter", "xml-to-json"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
