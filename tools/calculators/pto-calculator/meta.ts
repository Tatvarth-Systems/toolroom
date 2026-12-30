import { TreePalm } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pto-calculator",
  name: "PTO Calculator",
  seoTitle: "PTO Calculator: Leave Accrual and Balance by Date",
  description:
    "See how much paid leave you earn each pay period and what your balance will be on any date, with planned time off, a limit, or hours worked.",
  tagline: "Find out how much leave you will have by the day you want to go.",
  category: "calculators",
  group: "pay-and-leave",
  audiences: ["hr-teams", "small-business", "job-seekers"],
  keywords: [
    "pto calculator",
    "pto accrual calculator",
    "vacation accrual calculator",
    "leave accrual calculator",
    "how much pto will i have",
    "15 days pto per pay period",
    "sick leave 1 hour for every 30 hours",
    "annual leave calculator",
    "vacation days calculator",
  ],
  icon: TreePalm,
  related: [
    "hourly-to-salary-calculator",
    "overtime-pay-calculator",
    "uk-holiday-entitlement-calculator",
    "working-days-calculator",
    "staff-rota-maker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
