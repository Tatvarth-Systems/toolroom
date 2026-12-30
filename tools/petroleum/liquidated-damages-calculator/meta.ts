import { CalendarClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "liquidated-damages-calculator",
  name: "Liquidated Damages Calculator",
  seoTitle: "Liquidated Damages Calculator: LD per Week with Cap",
  description:
    "Work out liquidated damages for late work or supply: days of delay, excused days, percent a week, part weeks and the cap, with the date it is reached.",
  tagline: "Damages for delay, by the week and up to the cap.",
  category: "petroleum",
  group: "contracts-and-pay",
  audiences: ["oil-and-gas-teams", "finance", "small-business"],
  keywords: [
    "liquidated damages calculator",
    "ld calculation for delay",
    "ld 0.5 percent per week",
    "ld clause calculation",
    "penalty for delay in contract",
    "part of week ld",
    "maximum ld 5 percent",
    "ld on late delivery",
    "gst on liquidated damages",
  ],
  icon: CalendarClock,
  related: [
    "contractor-bill-calculator",
    "date-difference-calculator",
    "working-days-calculator",
    "tender-l1-comparison",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
