import { Landmark } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "emi-calculator",
  name: "EMI Calculator",
  seoTitle: "EMI Calculator for Home, Car and Personal Loans",
  description:
    "Work out the EMI, total interest and month-by-month schedule for any loan, find how much you can borrow, or compare a flat rate with a reducing one.",
  tagline:
    "See your EMI, the total interest and every payment to the last month.",
  category: "calculators",
  group: "finance",
  audiences: ["finance", "small-business", "students"],
  keywords: [
    "emi calculator",
    "home loan emi calculator",
    "car loan emi calculator",
    "personal loan emi calculator",
    "loan calculator",
    "flat rate vs reducing rate",
    "loan eligibility from emi",
    "amortization schedule",
    "monthly loan payment",
  ],
  icon: Landmark,
  related: [
    "loan-prepayment-calculator",
    "mortgage-calculator",
    "compound-interest-calculator",
    "inflation-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
