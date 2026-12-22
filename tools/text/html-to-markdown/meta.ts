import { FileDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-to-markdown",
  name: "HTML to Markdown",
  seoTitle: "HTML to Markdown Converter: Web Pages and Google Docs",
  description:
    "Convert HTML, or text copied from a web page, Google Docs or Word, to clean Markdown with tables and task lists. Free and runs in your browser.",
  tagline: "Turn HTML or copied web and Docs content into clean Markdown.",
  category: "text",
  group: "markdown",
  audiences: ["developers", "writers", "students"],
  keywords: [
    "html to markdown",
    "html to markdown converter",
    "convert html to markdown",
    "html to md",
    "google docs to markdown",
    "web page to markdown",
    "rich text to markdown",
    "word to markdown",
  ],
  icon: FileDown,
  related: ["markdown-to-html", "html-to-text", "markdown-editor"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
