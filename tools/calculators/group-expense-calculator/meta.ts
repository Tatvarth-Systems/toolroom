import { Users } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "group-expense-calculator",
  name: "Group Expense Calculator",
  seoTitle: "Group Expense Calculator: Who Owes Whom After a Trip",
  description:
    "Add shared costs from a trip, flat or party, tick who each one was for, and get a short list of payments that settles everyone. No app or sign-up.",
  tagline:
    "Work out who owes whom after a trip, with as few payments as possible.",
  category: "calculators",
  group: "everyday",
  audiences: ["students"],
  keywords: [
    "group expense calculator",
    "trip expense calculator",
    "who owes whom calculator",
    "expense splitter",
    "settle up calculator",
    "roommate expense calculator",
    "split expenses without app",
    "travel cost splitter",
  ],
  icon: Users,
  related: [
    "split-bill-calculator",
    "fuel-cost-calculator",
    "percentage-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
