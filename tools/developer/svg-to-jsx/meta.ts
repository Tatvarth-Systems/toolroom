import { Shapes } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "svg-to-jsx",
  name: "SVG to JSX",
  seoTitle: "SVG to JSX Converter: Clean React Icon Components",
  description:
    "Convert SVG to JSX or a typed React component. Fixes attribute names and styles, removes editor leftovers and can use currentColor. Runs in your browser.",
  tagline: "Paste an SVG and get a React component that works the first time.",
  category: "developer",
  group: "formatters",
  audiences: ["developers", "designers"],
  keywords: [
    "svg to jsx",
    "svg to react component",
    "svg to tsx",
    "convert svg to react",
    "svg to react",
    "svg jsx converter",
    "svg currentcolor",
  ],
  icon: Shapes,
  related: [
    "svg-optimizer",
    "html-formatter",
    "css-minifier",
    "json-to-typescript",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
