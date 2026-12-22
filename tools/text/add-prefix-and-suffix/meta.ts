import { TextCursorInput } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-prefix-and-suffix",
  name: "Add Prefix and Suffix",
  seoTitle: "Add Prefix and Suffix to Each Line, or Number Lines",
  description:
    "Add text to the start and end of every line, number lines, or remove prefixes, bullets and list numbers. Free, private and in your browser.",
  tagline:
    "Add text before and after every line, number lines, or strip them off.",
  category: "text",
  group: "lines-and-lists",
  audiences: [
    "developers",
    "marketers",
    "data-analysts",
    "writers",
    "educators",
  ],
  keywords: [
    "add prefix to each line",
    "add suffix to each line",
    "add text to beginning of each line",
    "add text to end of each line",
    "number lines online",
    "add line numbers",
    "remove bullet points from text",
    "remove numbering from list",
  ],
  icon: TextCursorInput,
  related: ["list-converter", "find-and-replace", "sort-lines"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
