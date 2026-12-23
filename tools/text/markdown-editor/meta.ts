import { SquarePen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "markdown-editor",
  name: "Markdown Editor",
  seoTitle: "Online Markdown Editor with Live Preview",
  description:
    "Write Markdown with a live preview, a formatting toolbar and shortcuts, then export to .md, HTML or formatted text. Private: runs in your browser.",
  tagline: "Write Markdown and see the result as you type.",
  category: "text",
  group: "markdown",
  audiences: ["developers", "writers", "students", "educators"],
  keywords: [
    "markdown editor",
    "online markdown editor",
    "markdown live preview",
    "markdown previewer",
    "readme editor",
    "github markdown editor",
    "markdown viewer",
    "write markdown online",
  ],
  icon: SquarePen,
  related: ["markdown-to-html", "markdown-to-pdf", "html-to-markdown"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
