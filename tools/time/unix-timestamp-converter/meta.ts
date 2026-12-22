import { Clock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "unix-timestamp-converter",
  name: "Unix Timestamp Converter",
  seoTitle: "Unix Timestamp Converter: Epoch to Date and Back",
  description:
    "Convert Unix timestamps in seconds, milliseconds, microseconds or nanoseconds to dates in any time zone, and dates back to epoch time. In your browser.",
  tagline:
    "Turn epoch time into a readable date in any time zone, or a date into epoch time.",
  category: "time",
  group: "timestamps",
  audiences: ["developers", "data-analysts"],
  keywords: [
    "unix timestamp converter",
    "epoch converter",
    "timestamp to date",
    "date to timestamp",
    "epoch time",
    "unix time",
    "milliseconds to date",
    "current unix timestamp",
  ],
  icon: Clock,
  related: ["uuid-generator", "jwt-decoder", "cron-expression-parser"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
