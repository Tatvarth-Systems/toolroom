import { AlarmClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "uk-late-payment-interest-calculator",
  name: "UK Late Payment Interest Calculator",
  seoTitle: "UK Late Payment Interest Calculator: 8% + Base Rate",
  description:
    "Work out statutory interest and the £40, £70 or £100 fixed sum on an overdue UK invoice, then copy a ready message to send. Free and private.",
  tagline:
    "Find the interest and fixed sum you can claim on an overdue UK invoice.",
  category: "country-tools",
  group: "united-kingdom",
  audiences: [
    "small-business",
    "finance",
    "designers",
    "developers",
    "writers",
  ],
  keywords: [
    "late payment interest calculator uk",
    "statutory interest calculator",
    "8% over base rate calculator",
    "late payment compensation £40 £70 £100",
    "overdue invoice interest uk",
    "commercial debt interest calculator",
    "unpaid invoice calculator uk",
    "late payment of commercial debts act",
  ],
  icon: AlarmClock,
  related: [
    "invoice-generator",
    "uk-vat-calculator",
    "uk-employer-cost-calculator",
    "payment-receipt-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "GB",
});
