import { Scaling } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "area-converter",
  name: "Area Converter",
  seoTitle: "Area Converter: Square Feet to Square Metres, Gaj, Acres",
  description:
    "Convert square feet to square metres, gaj, acres and hectares. Type a room as 12 x 10 to get its area in every unit. Runs in your browser.",
  tagline:
    "Convert sq ft, sq m, gaj, acres and hectares, or type a room as 12 x 10.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "small-business", "designers"],
  keywords: [
    "area converter",
    "square feet to square meters",
    "sq m to sq ft",
    "sq ft to gaj",
    "gaj to square feet",
    "acre to square feet",
    "hectare to acre",
    "square yards to square feet",
    "room size calculator",
  ],
  icon: Scaling,
  related: [
    "square-footage-calculator",
    "land-area-converter",
    "length-converter",
    "volume-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
