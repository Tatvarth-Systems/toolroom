import { WrapText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "remove-line-breaks",
  name: "Remove Line Breaks",
  seoTitle: "Remove Line Breaks: Fix Text Copied from PDFs and Emails",
  description:
    "Remove line breaks from text copied from a PDF or email, keep paragraphs and lists, and rejoin hyphenated words. Free, private and in your browser.",
  tagline: "Join broken lines from PDFs and emails back into clean paragraphs.",
  category: "text",
  group: "case-and-cleanup",
  audiences: ["students", "writers", "educators", "small-business"],
  keywords: [
    "remove line breaks",
    "remove line breaks from pdf text",
    "line break remover",
    "join lines",
    "remove paragraph breaks",
    "convert multiple lines to one line",
    "remove new lines",
    "fix pdf copy paste",
  ],
  icon: WrapText,
  related: ["remove-extra-spaces", "text-cleaner", "html-to-text"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
