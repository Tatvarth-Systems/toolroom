import { IndianRupee } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "psu-salary-calculator",
  name: "PSU Salary Calculator",
  seoTitle: "PSU Salary Calculator: E0 to E9 Pay with 59.1% IDA",
  description:
    "Work out the monthly pay of a PSU executive from basic pay, IDA, HRA and perks on the 2017 scales, or the arrears when a new IDA rate is paid late.",
  tagline: "Basic, IDA, HRA and perks, and IDA arrears.",
  category: "petroleum",
  group: "contracts-and-pay",
  audiences: ["oil-and-gas-teams", "job-seekers", "hr-teams"],
  keywords: [
    "psu salary calculator",
    "ida calculator",
    "ida rate october 2026",
    "psu e2 grade salary",
    "ida arrears calculator",
    "psu hra 30 percent",
    "psu pay scale e1 to e9",
    "cpse ida rates",
    "iocl ongc gail salary calculation",
    "psu cafeteria allowance 35 percent",
  ],
  icon: IndianRupee,
  related: [
    "leave-encashment-calculator",
    "income-tax-calculator",
    "in-hand-salary-calculator",
    "gratuity-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
