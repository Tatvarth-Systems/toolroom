import { GlassWater } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "glassmorphism-generator",
  name: "Glassmorphism Generator",
  seoTitle: "Glassmorphism CSS Generator with Contrast Check",
  description:
    "Build a frosted glass panel in CSS, test it on your own picture and see if its text stays readable on any background. Runs in your browser.",
  tagline: "Frosted glass panels that stay readable.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "glassmorphism generator",
    "glassmorphism css",
    "frosted glass css",
    "backdrop filter blur",
    "glass effect css",
    "css blur background",
    "transparent card css",
    "glass ui",
  ],
  icon: GlassWater,
  related: [
    "neumorphism-generator",
    "contrast-checker",
    "box-shadow-generator",
    "mesh-gradient-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
