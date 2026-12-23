import { ToggleRight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "neumorphism-generator",
  name: "Neumorphism Generator",
  seoTitle: "Neumorphism CSS Generator: Soft UI Shadows",
  description:
    "Pick a color and get matching light and dark shadows for raised, domed, hollow or pressed soft UI shapes. Add a visible edge and copy the CSS.",
  tagline: "Soft shapes that grow out of the page.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "neumorphism generator",
    "neumorphism css",
    "soft ui generator",
    "soft ui css",
    "neumorphic button",
    "neumorphic shadow",
    "inset shadow button",
    "neumorphism color",
  ],
  icon: ToggleRight,
  related: [
    "glassmorphism-generator",
    "box-shadow-generator",
    "border-radius-generator",
    "color-contrast-grid",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
