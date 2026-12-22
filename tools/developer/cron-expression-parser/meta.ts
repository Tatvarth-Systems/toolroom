import { CalendarClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cron-expression-parser",
  name: "Cron Expression Parser",
  seoTitle: "Cron Expression Parser: Explain Cron and See Next Runs",
  description:
    "Read any cron expression in plain English and see its next run times in your time zone. Build a schedule without learning the syntax. Free, no sign-up.",
  tagline: "Know what a cron line means and exactly when it will run next.",
  category: "developer",
  group: "testers",
  audiences: ["developers"],
  keywords: [
    "cron expression parser",
    "cron parser",
    "crontab generator",
    "cron expression generator",
    "cron schedule",
    "crontab explained",
    "cron next run",
    "cron every 5 minutes",
    "cron job schedule",
  ],
  icon: CalendarClock,
  related: ["unix-timestamp-converter", "regex-tester", "crontab-to-systemd"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
