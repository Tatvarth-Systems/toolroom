import { TicketPercent } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "discount-impact-calculator",
  name: "Discount Impact Calculator",
  seoTitle: "Discount Calculator for Sellers: Sales Needed to Profit",
  description:
    "See how many extra sales a discount needs before it pays. Works for percent off, rupees off and Buy 2 Get 1 Free, with GST handled. Free and private.",
  tagline: "Find out how many extra sales your offer needs to pay for itself.",
  category: "business",
  group: "pricing",
  audiences: ["small-business", "marketers", "finance"],
  keywords: [
    "discount impact calculator",
    "discount profit calculator",
    "buy 2 get 1 free calculator",
    "bogo profit calculator",
    "how much discount can i give",
    "discount margin calculator",
    "festival sale discount calculator",
    "break even discount",
  ],
  icon: TicketPercent,
  related: [
    "margin-calculator",
    "break-even-calculator",
    "online-seller-profit-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
