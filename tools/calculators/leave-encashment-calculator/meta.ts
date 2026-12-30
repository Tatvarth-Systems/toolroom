import { CalendarCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "leave-encashment-calculator",
  name: "Leave Encashment Calculator",
  seoTitle: "Leave Encashment Calculator: Amount and Tax-Free Part",
  description:
    "Work out leave encashment for PSU and private staff in India: earned and half-pay leave, the 300-day limit, and the tax-free part up to ₹25 lakh.",
  tagline: "What your unused leave pays, and how much is tax-free.",
  category: "calculators",
  group: "salary-and-tax",
  audiences: ["oil-and-gas-teams", "hr-teams", "job-seekers"],
  keywords: [
    "leave encashment calculator",
    "leave encashment tax exemption",
    "earned leave encashment on retirement",
    "leave encashment 25 lakh limit",
    "psu leave encashment 300 days",
    "section 10(10aa)",
    "half pay leave encashment",
    "el encashment formula",
    "leave salary calculation",
  ],
  icon: CalendarCheck,
  related: [
    "psu-salary-calculator",
    "gratuity-calculator",
    "income-tax-calculator",
    "pto-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
