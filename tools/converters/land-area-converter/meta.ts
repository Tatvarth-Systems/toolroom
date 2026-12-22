import { LandPlot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "land-area-converter",
  name: "Land Area Converter",
  seoTitle: "Bigha to Acre Converter: Katha, Guntha, Cent, Gaj, sq ft",
  description:
    "Convert bigha to acre, katha to square feet, guntha, cent, kanal, marla and gaj. Choose your state or type the bigha size in your land record.",
  tagline:
    "Convert bigha, katha, guntha and cent to acres or sq ft, state by state.",
  category: "converters",
  group: "everyday",
  audiences: ["small-business", "finance"],
  keywords: [
    "land area converter",
    "bigha to acre",
    "acre to bigha",
    "bigha to square feet",
    "katha to square feet",
    "guntha to square feet",
    "acre to guntha",
    "cent to square feet",
    "decimal to katha",
    "marla to square feet",
    "land measurement converter",
  ],
  icon: LandPlot,
  related: ["area-converter", "length-converter", "gst-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
