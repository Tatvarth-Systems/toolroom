import { Wallet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "us-paycheck-calculator",
  name: "US Paycheck Calculator",
  seoTitle: "Paycheck Calculator 2027: Take-Home Pay After Taxes",
  description:
    "See your take-home pay per paycheck in 2027 or 2026 after federal tax, Social Security, Medicare, 401(k) and health insurance. Salary or hourly.",
  tagline: "Find out what lands in your bank account on payday.",
  category: "country-tools",
  group: "united-states",
  audiences: ["job-seekers", "hr-teams", "finance", "small-business"],
  keywords: [
    "paycheck calculator",
    "take home pay calculator",
    "salary after taxes",
    "net pay calculator",
    "hourly paycheck calculator",
    "federal withholding calculator",
    "biweekly paycheck calculator",
    "paycheck calculator 2027",
    "w-4 calculator",
    "payroll tax calculator",
  ],
  icon: Wallet,
  related: [
    "hourly-to-salary-calculator",
    "overtime-pay-calculator",
    "401k-calculator",
    "us-self-employment-tax-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "US",
});
