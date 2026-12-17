import { UserRoundCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ltv-cac-calculator",
  name: "LTV CAC Calculator",
  seoTitle: "LTV CAC Calculator: Customer Lifetime Value in ₹",
  description:
    "Work out customer lifetime value, the cost to win a customer, the LTV to CAC ratio and payback months, for repeat buyers or subscriptions. In rupees.",
  tagline: "Compare what a customer is worth with what it costs to win one.",
  category: "business",
  group: "planning",
  audiences: ["marketers", "small-business", "finance"],
  keywords: [
    "ltv cac calculator",
    "customer lifetime value calculator",
    "customer acquisition cost calculator",
    "ltv cac ratio",
    "cac payback period calculator",
    "churn rate ltv calculator",
    "clv calculator india",
    "saas ltv calculator",
  ],
  icon: UserRoundCheck,
  related: [
    "ad-metrics-calculator",
    "cash-runway-calculator",
    "margin-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
