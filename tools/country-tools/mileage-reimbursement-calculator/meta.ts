import { Car } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mileage-reimbursement-calculator",
  name: "Mileage Reimbursement Calculator",
  seoTitle: "Mileage Reimbursement Calculator: IRS Rates 2026 and 2027",
  description:
    "List your trips and get the amount to claim. Each trip uses the IRS rate of its own date, including the July 2026 change. Download a CSV mileage log.",
  tagline:
    "Turn a list of trips into the amount to claim, at the right IRS rate.",
  category: "country-tools",
  group: "united-states",
  audiences: ["small-business", "finance", "hr-teams"],
  keywords: [
    "mileage reimbursement calculator",
    "irs mileage rate 2027",
    "irs mileage rate 2026",
    "mileage calculator for work",
    "gas mileage reimbursement",
    "mileage log",
    "76.5 cents per mile",
    "medical mileage rate",
    "business mileage deduction",
  ],
  icon: Car,
  related: [
    "expense-report-generator",
    "fuel-cost-calculator",
    "us-self-employment-tax-calculator",
    "us-paycheck-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "US",
});
