import { FileCode2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-formatter",
  name: "HTML Formatter",
  seoTitle: "HTML Formatter: Beautify HTML, CSS and JS Together",
  description:
    "Beautify messy or minified HTML, including the CSS and JavaScript inside it. Keeps pre blocks and template tags. Runs in your browser, no upload.",
  tagline:
    "Make messy HTML readable again, with the CSS and scripts inside it.",
  category: "developer",
  group: "formatters",
  audiences: ["developers", "designers"],
  keywords: [
    "html formatter",
    "html beautifier",
    "format html online",
    "html pretty print",
    "unminify html",
    "indent html",
    "html code formatter",
  ],
  icon: FileCode2,
  related: ["css-minifier", "xml-formatter", "html-css-js-playground"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
