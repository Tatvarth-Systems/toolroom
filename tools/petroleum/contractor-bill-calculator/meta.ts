import { ReceiptText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "contractor-bill-calculator",
  name: "Contractor Bill Calculator",
  seoTitle: "Contractor Bill Calculator: RA Bill with GST, TDS, Retention",
  description:
    "Work out the net payable on a contractor's running bill in India: GST, income tax TDS, 2% GST TDS, labour cess, retention, advance and other recoveries.",
  tagline: "Net payable on a running bill, after every deduction.",
  category: "petroleum",
  group: "contracts-and-pay",
  audiences: ["oil-and-gas-teams", "finance", "small-business"],
  keywords: [
    "ra bill calculation",
    "contractor bill deductions",
    "running account bill format",
    "tds on contractor bill with gst",
    "gst tds 2 percent calculation",
    "labour cess calculation",
    "retention money calculation",
    "net payable contractor bill",
    "bocw cess 1 percent",
    "psu contractor payment",
  ],
  icon: ReceiptText,
  related: [
    "liquidated-damages-calculator",
    "tds-calculator",
    "gst-calculator",
    "tender-l1-comparison",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
