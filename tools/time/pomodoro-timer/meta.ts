import { Hourglass } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pomodoro-timer",
  name: "Pomodoro Timer",
  seoTitle: "Pomodoro Timer: 25-Minute Focus Rounds with Breaks",
  description:
    "A simple Pomodoro timer with focus rounds, short and long breaks, your own lengths and a gentle sound. Works in a background tab, with no sign-up.",
  tagline: "Work in focused rounds with a break after each one.",
  category: "time",
  group: "timers",
  audiences: ["students", "writers"],
  keywords: [
    "pomodoro timer",
    "pomodoro",
    "focus timer",
    "study timer",
    "25 5 timer",
    "50 10 timer",
    "tomato timer",
    "work break timer",
  ],
  icon: Hourglass,
  related: ["countdown-timer", "stopwatch", "timesheet-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
