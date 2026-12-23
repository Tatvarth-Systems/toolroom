import { LoaderCircle } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "css-loader-generator",
  name: "CSS Loader Generator",
  seoTitle: "CSS Loader Generator: Spinners, Dots and Skeletons",
  description:
    "Pick a spinner, dots, bars or skeleton placeholder, set its color, size and speed and copy the HTML and CSS. One element, no images or scripts.",
  tagline: "Loading animations from a single element.",
  category: "design",
  group: "css",
  audiences: ["designers", "developers"],
  keywords: [
    "css loader generator",
    "css spinner",
    "loading animation css",
    "css loading dots",
    "skeleton loader css",
    "html loader",
    "spinner generator",
    "pure css loader",
  ],
  icon: LoaderCircle,
  related: [
    "cubic-bezier-generator",
    "css-button-generator",
    "svg-wave-generator",
    "css-minifier",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
