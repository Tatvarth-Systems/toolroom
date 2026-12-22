import { Timer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "stopwatch",
  name: "Stopwatch",
  seoTitle: "Online Stopwatch with Laps and Keyboard Controls",
  description:
    "Time anything to the hundredth of a second, with laps, fastest and slowest marks, keyboard shortcuts and a full-screen view. Copy laps to a sheet.",
  tagline: "Time anything, with laps you can copy.",
  category: "time",
  group: "timers",
  audiences: ["educators", "students"],
  keywords: [
    "stopwatch",
    "online stopwatch",
    "stopwatch with laps",
    "lap timer",
    "full screen stopwatch",
    "classroom stopwatch",
    "stopwatch with milliseconds",
    "sports timer",
  ],
  icon: Timer,
  related: ["countdown-timer", "running-pace-calculator", "pomodoro-timer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
