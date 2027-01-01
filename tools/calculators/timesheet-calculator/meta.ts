import { ClipboardClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "timesheet-calculator",
  name: "Hours and Timesheet Calculator",
  seoTitle: "Hours Calculator: Timesheet with Breaks and Overtime",
  description:
    "Add up hours worked from start and finish times, with breaks, night shifts, overtime and pay. See hours and minutes, and decimal hours for payroll.",
  tagline: "Add up hours worked, with breaks, night shifts and pay.",
  category: "calculators",
  group: "pay-and-leave",
  audiences: ["small-business", "students", "hr-teams"],
  keywords: [
    "hours calculator",
    "timesheet calculator",
    "time card calculator",
    "hours worked calculator",
    "work hours calculator with lunch break",
    "overtime calculator",
    "hours and minutes to decimal",
    "night shift hours calculator",
  ],
  icon: ClipboardClock,
  related: [
    "overtime-pay-calculator",
    "time-calculator",
    "working-days-calculator",
    "freelance-rate-calculator",
    "date-difference-calculator",
    "staff-rota-maker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
