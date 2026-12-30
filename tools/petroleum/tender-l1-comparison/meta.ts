import { Gavel } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tender-l1-comparison",
  name: "Tender L1 Comparison",
  seoTitle: "L1 Comparison: Tender Ranking with MSE and Local Preference",
  description:
    "Rank bids by loaded price and see who may match L1 in Indian government tenders: MSE within 15%, Class-I local supplier within 20%, and each one's share.",
  tagline: "Rank loaded prices and see who may match L1.",
  category: "petroleum",
  group: "contracts-and-pay",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "l1 comparison statement",
    "comparative statement of quotations",
    "mse purchase preference 15 percent",
    "l1 plus 15 percent msme",
    "class 1 local supplier purchase preference",
    "make in india purchase preference 20 percent",
    "ppp mii order calculation",
    "tender price loading",
    "l1 bidder calculation",
    "mse 25 percent quantity",
  ],
  icon: Gavel,
  related: [
    "contractor-bill-calculator",
    "liquidated-damages-calculator",
    "msme-interest-calculator",
    "landed-cost-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
