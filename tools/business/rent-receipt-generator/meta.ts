import { House } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rent-receipt-generator",
  name: "Rent Receipt Generator",
  seoTitle: "Rent Receipt Generator for HRA, Full Year PDF",
  description:
    "Make rent receipts for HRA, one for each month or the full year in a single PDF, with landlord PAN and revenue stamp space. Free, nothing uploaded.",
  tagline:
    "A receipt for every month of rent, ready for your landlord to sign.",
  category: "business",
  group: "invoicing",
  audiences: ["finance", "hr-teams"],
  keywords: [
    "rent receipt generator",
    "rent receipt for hra",
    "house rent receipt format",
    "rent receipt pdf",
    "monthly rent receipt",
    "rent receipt with landlord pan",
    "rent receipt with revenue stamp",
    "hra proof",
  ],
  icon: House,
  related: [
    "hra-exemption-calculator",
    "payment-receipt-generator",
    "salary-slip-generator",
    "tds-calculator",
    "amount-in-words",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
});
