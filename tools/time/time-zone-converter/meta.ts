import { Globe } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "time-zone-converter",
  name: "Time Zone Converter",
  seoTitle: "Time Zone Converter: IST, EST, PST, GMT and More",
  description:
    "Convert a time between India, the US, the UK and any other time zone. Pick a future date and daylight saving is worked out for that day.",
  tagline: "Convert a time to other time zones, for any date.",
  category: "time",
  group: "time-zones",
  audiences: ["developers", "small-business"],
  keywords: [
    "time zone converter",
    "ist to est",
    "est to ist",
    "pst to ist",
    "gmt to ist",
    "ist to gmt",
    "time difference calculator",
    "convert time zones",
    "utc to ist",
  ],
  icon: Globe,
  related: ["meeting-planner", "world-clock", "unix-timestamp-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
