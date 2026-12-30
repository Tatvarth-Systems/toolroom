import { LocateFixed } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gps-coordinate-converter",
  name: "GPS Coordinate Converter",
  seoTitle: "GPS Coordinate Converter: DMS, Decimal Degrees and UTM",
  description:
    "Convert coordinates between decimal degrees, degrees minutes seconds and UTM. Paste one point or a whole list from a survey report and save it as Excel or KML.",
  tagline:
    "Decimal degrees, minutes and seconds, and UTM, for one point or a list.",
  category: "petroleum",
  group: "field-locations",
  audiences: ["oil-and-gas-teams", "students", "data-analysts"],
  keywords: [
    "gps coordinate converter",
    "dms to decimal degrees",
    "degrees minutes seconds converter",
    "utm to lat long",
    "lat long to utm",
    "decimal degrees to dms",
    "batch coordinate converter",
    "easting northing to lat long",
    "utm zone india",
    "coordinates to google maps",
  ],
  icon: LocateFixed,
  related: [
    "chainage-calculator",
    "kml-converter",
    "kml-distance-and-area-calculator",
    "geotagged-photos-to-kml",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
