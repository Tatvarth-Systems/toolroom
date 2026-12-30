import { Cuboid } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "concrete-calculator",
  name: "Concrete Calculator",
  seoTitle: "Concrete Calculator: Cubic Yards, Bags and Cost",
  description:
    "Work out the concrete for slabs, footings, columns, post holes and steps, in cubic yards or metres, bags of dry mix, or cement, sand and stone.",
  tagline: "Count the yards or bags of concrete for a slab or post holes.",
  category: "calculators",
  group: "home",
  audiences: ["small-business"],
  keywords: [
    "concrete calculator",
    "how much concrete do i need",
    "concrete slab calculator",
    "concrete bag calculator",
    "80 lb bags of concrete in a yard",
    "cubic yards of concrete",
    "post hole concrete calculator",
    "concrete footing calculator",
    "concrete steps calculator",
    "concrete calculator m3",
    "cement sand aggregate calculator",
  ],
  icon: Cuboid,
  related: [
    "gravel-and-mulch-calculator",
    "square-footage-calculator",
    "tile-calculator",
    "volume-converter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
