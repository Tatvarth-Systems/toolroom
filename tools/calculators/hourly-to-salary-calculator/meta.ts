import { Banknote } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hourly-to-salary-calculator",
  name: "Hourly to Salary Calculator",
  seoTitle: "Hourly to Salary Calculator: Yearly, Monthly, Weekly Pay",
  description:
    "Turn an hourly wage into yearly, monthly, biweekly and weekly pay, or a salary back into an hourly rate. Set your own hours, unpaid weeks and raise.",
  tagline: "See what an hourly wage is a year, or what a salary is an hour.",
  category: "calculators",
  group: "pay-and-leave",
  audiences: ["job-seekers", "hr-teams", "small-business", "finance"],
  keywords: [
    "hourly to salary calculator",
    "salary to hourly calculator",
    "hourly wage to annual salary",
    "annual salary to hourly rate",
    "how much is 25 an hour annually",
    "biweekly pay calculator",
    "wage calculator",
    "pay raise calculator",
    "day rate to annual salary",
  ],
  icon: Banknote,
  related: [
    "us-paycheck-calculator",
    "uk-take-home-pay-calculator",
    "overtime-pay-calculator",
    "pto-calculator",
    "freelance-rate-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
