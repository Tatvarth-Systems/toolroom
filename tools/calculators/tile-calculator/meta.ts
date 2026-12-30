import { Grid2x2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tile-calculator",
  name: "Tile Calculator",
  seoTitle: "Tile Calculator: Tiles and Boxes for Floors and Walls",
  description:
    "Work out how many tiles and boxes to buy for any floor or wall, with grout gaps, waste and cost. Common sizes in mm, rooms in feet or metres.",
  tagline: "Count the tiles and boxes for a floor or wall, with spares.",
  category: "calculators",
  group: "home",
  audiences: ["small-business", "designers"],
  keywords: [
    "tile calculator",
    "how many tiles do i need",
    "floor tile calculator",
    "wall tile calculator",
    "tile calculator in feet",
    "tiles per box calculator",
    "2x2 tile calculator",
    "tile wastage calculator",
    "bathroom tile calculator",
  ],
  icon: Grid2x2,
  related: [
    "paint-calculator",
    "square-footage-calculator",
    "area-converter",
    "unit-price-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
