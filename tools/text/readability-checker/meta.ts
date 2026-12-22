import { BookOpenCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "readability-checker",
  name: "Readability Checker",
  seoTitle: "Readability Checker: Flesch Score and Grade Level",
  description:
    "Check how easy your English text is to read with Flesch Reading Ease, Flesch-Kincaid, Gunning Fog and SMOG, and find long and passive sentences. Private.",
  tagline: "Score how easy your writing is to read, and find sentences to fix.",
  category: "text",
  group: "counters",
  audiences: ["writers", "students", "educators", "marketers"],
  keywords: [
    "readability checker",
    "readability score",
    "flesch reading ease",
    "flesch kincaid grade level",
    "gunning fog index",
    "smog index",
    "passive voice checker",
    "reading level checker",
    "plain english checker",
  ],
  icon: BookOpenCheck,
  related: ["word-counter", "word-frequency-counter", "character-counter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
