import { Clock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "world-clock",
  name: "World Clock",
  seoTitle: "World Clock: Current Time in Any City, Live",
  description:
    "See the current time in cities around the world, with the date, day or night, and the gap from your own time. Bookmark or share your list of places.",
  tagline: "See the time now in the places you care about.",
  category: "time",
  group: "time-zones",
  audiences: ["small-business", "developers"],
  keywords: [
    "world clock",
    "current time in usa",
    "time now in london",
    "world time",
    "international clock",
    "current time in new york",
    "multiple time zone clock",
    "what time is it in dubai",
  ],
  icon: Clock,
  related: ["time-zone-converter", "meeting-planner", "event-countdown"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
