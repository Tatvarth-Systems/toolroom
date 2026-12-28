import { FileCheck2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gstr-2b-reconciliation",
  name: "GSTR-2B Reconciliation",
  seoTitle: "GSTR-2B Reconciliation with Purchase Register, Free",
  description:
    "Match your purchase register with GSTR-2B in the browser. Finds missing invoices, wrong amounts, typing differences and credit you can't claim yet.",
  tagline: "Match GSTR-2B with your purchases and find missing credit.",
  category: "business",
  group: "reconciliation",
  audiences: ["small-business", "finance"],
  keywords: [
    "gstr 2b reconciliation",
    "gstr 2b reconciliation tool",
    "gstr 2b vs purchase register",
    "gstr 2b reconciliation in excel",
    "itc reconciliation",
    "gst reconciliation tool free",
    "input tax credit mismatch",
    "invoice not showing in gstr 2b",
  ],
  icon: FileCheck2,
  related: [
    "gstin-validator",
    "bank-reconciliation",
    "gst-calculator",
    "csv-compare",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "beta",
});
