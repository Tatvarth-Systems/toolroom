import { Heading } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "title-case-converter",
  name: "Title Case Converter",
  seoTitle: "Title Case Converter: APA, Chicago, AP and MLA Style",
  description:
    "Capitalise titles and headings the right way for APA, Chicago, AP or MLA style, one line or a whole list at once. Free and private, in your browser.",
  tagline: "Capitalise headings correctly for APA, Chicago, AP or MLA style.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["writers", "students", "educators", "marketers"],
  keywords: [
    "title case converter",
    "title capitalization",
    "headline capitalization",
    "apa title case",
    "chicago title case",
    "ap style title case",
    "mla title case",
    "capitalize my title",
  ],
  icon: Heading,
  related: [
    "citation-generator",
    "case-converter",
    "word-counter",
    "readability-checker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
