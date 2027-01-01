import { PartyPopper } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "event-countdown",
  name: "Event Countdown",
  seoTitle: "Event Countdown: Days Until Any Date, with a Link",
  description:
    "Count down the days, hours, minutes and seconds to an exam, a wedding or a launch, and share it with a link that shows the right time everywhere.",
  tagline: "Count down to a big day and share it with a link.",
  category: "time",
  group: "timers",
  audiences: ["students", "marketers"],
  keywords: [
    "event countdown",
    "days until",
    "countdown to date",
    "exam countdown",
    "wedding countdown",
    "new year countdown",
    "launch countdown",
    "how many days until",
  ],
  icon: PartyPopper,
  related: [
    "countdown-timer",
    "date-difference-calculator",
    "time-zone-converter",
    "printable-calendar",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
