import { Minimize2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "css-minifier",
  name: "CSS Minifier",
  seoTitle: "CSS Minifier and Beautifier with Gzip Size",
  description:
    "Minify CSS safely or beautify it, and see the size before and after, with gzip. Handles nesting, calc and custom properties. Runs in your browser.",
  tagline:
    "Make a stylesheet smaller without changing what it does, or lay it out to read.",
  category: "developer",
  group: "formatters",
  audiences: ["developers", "designers"],
  keywords: [
    "css minifier",
    "minify css",
    "css beautifier",
    "css compressor",
    "css formatter",
    "unminify css",
    "compress css online",
  ],
  icon: Minimize2,
  related: ["html-formatter", "svg-to-jsx", "base64-encoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
