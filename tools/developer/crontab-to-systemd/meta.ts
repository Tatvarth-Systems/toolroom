import { Timer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "crontab-to-systemd",
  name: "Crontab to systemd Timer",
  seoTitle: "Crontab to systemd Timer Converter",
  description:
    "Convert crontab lines into systemd service and timer files with the right OnCalendar value, quoting and install commands. Free, and runs in your browser.",
  tagline: "Move a cron job to a systemd timer without learning the syntax.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "crontab to systemd",
    "cron to systemd timer",
    "systemd timer generator",
    "oncalendar generator",
    "systemd timer example",
    "systemd service generator",
    "convert cron job",
    "oncalendar syntax",
  ],
  icon: Timer,
  related: [
    "cron-expression-parser",
    "chmod-calculator",
    "docker-run-to-compose",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
