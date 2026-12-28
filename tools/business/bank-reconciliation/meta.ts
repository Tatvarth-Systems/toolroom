import { Landmark } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "bank-reconciliation",
  name: "Bank Reconciliation",
  seoTitle: "Bank Reconciliation Online: Match Statement and Books",
  description:
    "Match a bank statement with your ledger from Excel or CSV. Finds missing entries and uncleared cheques, and writes the reconciliation statement.",
  tagline: "Match your bank statement with your books and explain the gap.",
  category: "business",
  group: "reconciliation",
  audiences: ["small-business", "finance"],
  keywords: [
    "bank reconciliation",
    "bank reconciliation statement",
    "bank reconciliation tool",
    "match bank statement with ledger",
    "bank reconciliation in excel",
    "brs format",
    "bank statement reconciliation online",
    "uncleared cheques",
  ],
  icon: Landmark,
  related: [
    "gstr-2b-reconciliation",
    "csv-compare",
    "pdf-to-excel",
    "cash-runway-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
