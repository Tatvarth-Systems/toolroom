import { Ruler } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "square-footage-calculator",
  name: "Square Footage Calculator",
  seoTitle: "Square Footage Calculator for Rooms of Any Shape",
  description:
    "Find the square footage of a room, house or yard. Type 12' 6\" or decimals, add several rooms, take away closets, and get the cost per square foot.",
  tagline: "Add up rooms and odd shapes in square feet, with the cost.",
  category: "calculators",
  group: "home",
  audiences: ["small-business", "designers", "students"],
  keywords: [
    "square footage calculator",
    "square feet calculator",
    "how to calculate square footage",
    "sq ft calculator",
    "square footage of a room",
    "square footage of a house",
    "l shaped room square footage",
    "square feet from inches",
    "square yards calculator carpet",
    "cost per square foot calculator",
  ],
  icon: Ruler,
  related: [
    "tile-calculator",
    "paint-calculator",
    "concrete-calculator",
    "gravel-and-mulch-calculator",
    "area-converter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
