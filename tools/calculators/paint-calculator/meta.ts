import { PaintRoller } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "paint-calculator",
  name: "Paint Calculator",
  seoTitle: "Paint Calculator: How Many Litres for a Room or Wall",
  description:
    "Work out how many litres of paint a room needs from its size, doors, windows, coats and coverage, and which tins to buy. In feet or metres.",
  tagline: "Measure the room and get the litres and tins to buy.",
  category: "calculators",
  group: "home",
  audiences: ["small-business", "designers"],
  keywords: [
    "paint calculator",
    "how much paint do i need",
    "wall paint calculator",
    "litres of paint for room",
    "paint coverage calculator",
    "room painting cost",
    "paint calculator in feet",
    "ceiling paint calculator",
  ],
  icon: PaintRoller,
  related: [
    "tile-calculator",
    "square-footage-calculator",
    "area-converter",
    "unit-price-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
