import { WalletCards } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "salary-slip-generator",
  name: "Salary Slip Generator",
  seoTitle: "Salary Slip Generator: India Format, Free PDF",
  description:
    "Make a salary slip with the details the new Form V wage slip asks for: rates, days paid, overtime, PF, ESI and net pay in words. Free PDF.",
  tagline: "Make a pay slip for your staff in the new wage slip format.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance", "hr-teams"],
  keywords: [
    "salary slip generator",
    "salary slip format",
    "payslip generator india",
    "pay slip format pdf",
    "wage slip form v",
    "salary slip for small business",
    "loss of pay calculation",
    "salary slip with pf and esi",
  ],
  icon: WalletCards,
  related: [
    "in-hand-salary-calculator",
    "amount-in-words",
    "tds-calculator",
    "payment-receipt-generator",
    "rent-receipt-generator",
    "org-chart-maker",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
