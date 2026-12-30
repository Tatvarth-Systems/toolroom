import { Wallet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "in-hand-salary-calculator",
  name: "In-Hand Salary Calculator",
  seoTitle: "CTC to In-Hand Salary Calculator 2026-27",
  description:
    "Turn a CTC into the salary that reaches your bank after PF, tax and gratuity, with variable pay kept apart, and compare two job offers side by side.",
  tagline: "Find out what a CTC really pays you each month.",
  category: "calculators",
  group: "salary-and-tax",
  audiences: ["job-seekers", "finance", "small-business", "hr-teams"],
  keywords: [
    "in hand salary calculator",
    "ctc to in hand salary",
    "take home salary calculator",
    "12 lpa in hand salary",
    "salary calculator india",
    "compare job offers",
    "monthly salary from ctc",
    "variable pay after tax",
    "lpa to monthly salary",
  ],
  icon: Wallet,
  related: [
    "income-tax-calculator",
    "epf-calculator",
    "gratuity-calculator",
    "salary-slip-generator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
