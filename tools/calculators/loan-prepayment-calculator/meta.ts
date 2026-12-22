import { PiggyBank } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "loan-prepayment-calculator",
  name: "Loan Prepayment Calculator",
  seoTitle: "Loan Prepayment Calculator: Interest and Time Saved",
  description:
    "See how much interest and how many months a prepayment saves, one time, monthly or yearly, and compare a shorter loan with a lower EMI.",
  tagline: "Find out what paying extra on your loan really saves you.",
  category: "calculators",
  group: "finance",
  audiences: ["finance"],
  keywords: [
    "loan prepayment calculator",
    "home loan prepayment calculator",
    "part payment calculator",
    "reduce emi or tenure",
    "extra emi calculator",
    "prepay home loan",
    "loan foreclosure savings",
    "interest saved calculator",
  ],
  icon: PiggyBank,
  related: ["emi-calculator", "sip-calculator", "fd-rd-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
