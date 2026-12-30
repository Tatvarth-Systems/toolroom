import { Milestone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chainage-calculator",
  name: "Chainage Calculator",
  seoTitle: "Chainage to Latitude and Longitude Calculator",
  description:
    "Find the GPS position of a chainage such as km 142.350 from two known markers, or the reverse. For pipelines, roads and railways, with KML export.",
  tagline: "Turn a km reading into a point on the map, and back.",
  category: "petroleum",
  group: "field-locations",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "chainage calculator",
    "chainage to lat long",
    "chainage to coordinates converter",
    "pipeline chainage calculator",
    "kilometre post to gps",
    "km stone location",
    "find chainage from latitude and longitude",
    "stationing calculator",
    "kp to coordinates",
    "chainage kml",
  ],
  icon: Milestone,
  related: [
    "gps-coordinate-converter",
    "kml-converter",
    "kml-distance-and-area-calculator",
    "geotagged-photos-to-kml",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
