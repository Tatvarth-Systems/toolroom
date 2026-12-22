import { TextWrap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-wrapper",
  name: "Text Wrapper",
  seoTitle: "Word Wrap Text Online: Wrap Lines at 72 or 80 Characters",
  description:
    "Wrap text at 72, 80 or any number of characters per line, keeping paragraphs, email quotes, lists and code blocks. Free, private, in your browser.",
  tagline:
    "Hard-wrap text at a fixed width for plain-text email, commits and code.",
  category: "text",
  group: "lines-and-lists",
  audiences: ["developers", "writers"],
  keywords: [
    "word wrap text",
    "wrap text at 80 characters",
    "hard wrap text",
    "line wrap tool",
    "wrap lines online",
    "reflow text",
    "wrap commit message",
    "fixed width text",
  ],
  icon: TextWrap,
  related: ["remove-line-breaks", "text-splitter", "add-prefix-and-suffix"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
