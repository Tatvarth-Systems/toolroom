import { MapPinned } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "kml-converter",
  name: "KML Converter",
  seoTitle: "KML Converter: KMZ to Excel, CSV to KML, GPX and GeoJSON",
  description:
    "Convert KML and KMZ to Excel or CSV, and Excel lists of coordinates to KML. Also reads and writes GPX and GeoJSON. Files are converted on your device.",
  tagline: "KML, KMZ, GPX, GeoJSON, CSV and Excel, from any one to any other.",
  category: "petroleum",
  group: "field-locations",
  audiences: ["oil-and-gas-teams", "data-analysts"],
  keywords: [
    "kml to excel",
    "kmz to excel converter",
    "excel to kml",
    "csv to kml",
    "kmz to kml",
    "gpx to kml",
    "kml to csv",
    "kml to geojson",
    "geojson to kml",
    "extract coordinates from kmz",
    "kml to gpx",
  ],
  icon: MapPinned,
  related: [
    "kml-distance-and-area-calculator",
    "gps-coordinate-converter",
    "geotagged-photos-to-kml",
    "excel-to-csv",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
