import { AlarmClockPlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "overtime-pay-calculator",
  name: "Overtime Pay Calculator",
  seoTitle: "Overtime Pay Calculator: Time and a Half, Double Time",
  description:
    "Work out a week's overtime pay at time and a half or double time, under US federal or California rules or your own, with bonuses counted properly.",
  tagline:
    "Enter the hours of your week and see the overtime you should be paid.",
  category: "calculators",
  group: "pay-and-leave",
  audiences: ["hr-teams", "small-business", "job-seekers"],
  keywords: [
    "overtime calculator",
    "overtime pay calculator",
    "time and a half calculator",
    "double time calculator",
    "california overtime calculator",
    "flsa overtime",
    "regular rate of pay calculator",
    "overtime with bonus",
    "7th day overtime",
  ],
  icon: AlarmClockPlus,
  related: [
    "us-paycheck-calculator",
    "timesheet-calculator",
    "hourly-to-salary-calculator",
    "pto-calculator",
    "staff-rota-maker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
