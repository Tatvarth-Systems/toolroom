import { Wallet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "expense-report-generator",
  name: "Expense Report Generator",
  seoTitle: "Expense Report and Travel Claim Form Maker",
  description:
    "Fill in an expense claim with bills, own-vehicle km and an advance taken off. Totals by category, approval line and PDF. Free, nothing uploaded.",
  tagline: "Turn a pocketful of bills into a claim your accounts team can pay.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance", "hr-teams"],
  keywords: [
    "expense report generator",
    "expense claim form",
    "travel reimbursement form",
    "expense reimbursement format",
    "travel expense claim format",
    "conveyance claim form",
    "petrol reimbursement form per km",
    "employee expense report pdf",
  ],
  icon: Wallet,
  related: [
    "mileage-reimbursement-calculator",
    "salary-slip-generator",
    "payment-receipt-generator",
    "amount-in-words",
    "cash-runway-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
});
