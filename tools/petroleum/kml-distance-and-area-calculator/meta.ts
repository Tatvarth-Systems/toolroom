import { LandPlot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "kml-distance-and-area-calculator",
  name: "KML Distance and Area Calculator",
  seoTitle: "KML Area Calculator: Plot Area and Route Length from GPS",
  description:
    "Find the area of a plot or the length of a route from GPS corners or a KML, KMZ or GPX file. Results in acres, hectares, guntha, bigha, metres and km.",
  tagline: "Area of a plot and length of a route, from corners or a KML file.",
  category: "petroleum",
  group: "field-locations",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "kml area calculator",
    "land area calculator from gps coordinates",
    "area from latitude and longitude",
    "kmz area in acres",
    "kml distance calculator",
    "route length from kml",
    "plot area calculator coordinates",
    "gps land measurement",
    "google earth area to acre",
  ],
  icon: LandPlot,
  related: [
    "kml-converter",
    "land-area-converter",
    "gps-coordinate-converter",
    "chainage-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
