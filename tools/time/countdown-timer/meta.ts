import { AlarmClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "countdown-timer",
  name: "Countdown Timer",
  seoTitle: "Countdown Timer Online with Alarm and Full Screen",
  description:
    "Set a timer for minutes or hours, with an alarm that rings on time even from a background tab. Large full-screen digits for classrooms and kitchens.",
  tagline: "Set a timer with a clear alarm and large digits.",
  category: "time",
  group: "timers",
  audiences: ["educators", "students"],
  keywords: [
    "countdown timer",
    "online timer",
    "timer with alarm",
    "5 minute timer",
    "10 minute timer",
    "classroom timer",
    "full screen timer",
    "1 hour timer",
  ],
  icon: AlarmClock,
  related: ["stopwatch", "pomodoro-timer", "event-countdown"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
