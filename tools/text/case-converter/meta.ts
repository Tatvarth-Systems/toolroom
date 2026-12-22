import { CaseUpper } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "case-converter",
  name: "Case Converter",
  seoTitle: "Case Converter: Upper, Lower, Sentence, Title and camelCase",
  description:
    "Change text to sentence case, lower case, UPPER CASE, Title Case or camelCase, snake_case and kebab-case in one click. Free, private and in your browser.",
  tagline: "Fix letter case in one click, from sentence case to snake_case.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["writers", "students", "developers", "marketers"],
  keywords: [
    "case converter",
    "convert case",
    "uppercase to lowercase",
    "lowercase to uppercase",
    "sentence case converter",
    "capitalize each word",
    "camelcase converter",
    "snake case converter",
    "kebab case converter",
    "caps lock fix",
  ],
  icon: CaseUpper,
  related: ["title-case-converter", "text-cleaner", "remove-extra-spaces"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
