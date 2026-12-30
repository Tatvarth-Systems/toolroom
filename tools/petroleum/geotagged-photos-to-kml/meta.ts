import { Camera } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "geotagged-photos-to-kml",
  name: "Geotagged Photos to KML and Excel",
  seoTitle: "Geotagged Photos to KML and Excel, Without Uploading",
  description:
    "Turn site photos into a list of locations in Excel, a KML for Google Earth, or a KMZ with the photos inside. Reads JPG and iPhone HEIC on your device.",
  tagline: "A location sheet and a Google Earth file from your site photos.",
  category: "petroleum",
  group: "field-locations",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "geotagged photos to kml",
    "photo gps to excel",
    "extract gps coordinates from photos",
    "photos to google earth",
    "photo location list",
    "geotag photo to kmz",
    "site inspection photos map",
    "image gps extractor",
    "heic gps location",
  ],
  icon: Camera,
  related: [
    "kml-converter",
    "image-metadata-viewer",
    "gps-coordinate-converter",
    "chainage-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
