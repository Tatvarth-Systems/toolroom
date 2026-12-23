import { AlignHorizontalSpaceBetween } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "flexbox-generator",
  name: "Flexbox Generator",
  seoTitle: "Flexbox Generator: Align, Center and Wrap Items",
  description:
    "Arrange items in a live preview and copy the flexbox CSS and HTML. Covers centering, wrapping, grow and shrink, with six common layouts to start.",
  tagline: "Alignment you can see before you copy it.",
  category: "design",
  group: "layout",
  audiences: ["designers", "developers"],
  keywords: [
    "flexbox generator",
    "css flexbox",
    "flexbox playground",
    "center a div",
    "justify content",
    "align items",
    "flex grow shrink basis",
    "flexbox layout generator",
  ],
  icon: AlignHorizontalSpaceBetween,
  related: [
    "css-grid-generator",
    "clamp-generator",
    "css-button-generator",
    "px-to-rem-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
