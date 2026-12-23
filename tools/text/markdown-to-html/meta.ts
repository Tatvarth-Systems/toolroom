import { FileType } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "markdown-to-html",
  name: "Markdown to HTML",
  seoTitle: "Markdown to HTML Converter: Clean, Safe HTML",
  description:
    "Convert Markdown to clean HTML with GitHub tables, task lists and heading IDs. Unsafe code removed, live preview, full page option. Free, in your browser.",
  tagline: "Turn Markdown into clean, safe HTML for a site, a CMS or an email.",
  category: "text",
  group: "markdown",
  audiences: ["developers", "writers", "marketers"],
  keywords: [
    "markdown to html",
    "markdown to html converter",
    "convert markdown to html",
    "md to html",
    "github markdown to html",
    "readme to html",
    "markdown html online",
  ],
  icon: FileType,
  related: ["html-to-markdown", "markdown-to-pdf", "markdown-editor"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
