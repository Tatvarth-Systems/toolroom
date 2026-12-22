import { CalendarClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "meeting-planner",
  name: "Meeting Planner",
  seoTitle: "Meeting Planner Across Time Zones: Find a Good Time",
  description:
    "Compare working hours in up to six places, see the best time to meet at once, and copy it in everyone's local time. Takes care of daylight saving.",
  tagline: "Find a meeting time that suits people in several places.",
  category: "time",
  group: "time-zones",
  audiences: ["small-business", "developers"],
  keywords: [
    "meeting planner",
    "time zone meeting planner",
    "best time to meet across time zones",
    "international meeting planner",
    "overlap working hours",
    "schedule meeting different time zones",
    "india us meeting time",
    "world meeting planner",
  ],
  icon: CalendarClock,
  related: ["time-zone-converter", "world-clock", "working-days-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
