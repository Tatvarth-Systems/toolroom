import { Quote } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "citation-generator",
  name: "Citation Generator",
  seoTitle: "Citation Generator: APA, MLA, Chicago and Harvard",
  description:
    "Type in the details of a website, book, article or video and get the reference and in-text citation in APA 7, MLA 9, Chicago 18 or Harvard style.",
  tagline: "Turn a source into a reference in APA, MLA, Chicago or Harvard.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators", "writers"],
  keywords: [
    "citation generator",
    "apa citation generator",
    "mla citation generator",
    "harvard referencing generator",
    "chicago style citation",
    "bibliography maker",
    "works cited generator",
    "reference generator",
    "in-text citation",
    "cite a website",
  ],
  icon: Quote,
  related: [
    "title-case-converter",
    "gpa-calculator",
    "word-counter",
    "final-grade-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
