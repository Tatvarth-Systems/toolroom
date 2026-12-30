import { Calculator } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "petrol-pump-shift-calculator",
  name: "Petrol Pump Shift Calculator",
  seoTitle: "Petrol Pump Shift Calculator: Nozzle Readings and Cash",
  description:
    "Close a petrol pump shift: enter nozzle readings, testing and prices, with a price change in between, and match sales with cash, UPI, cards and credit.",
  tagline: "From nozzle readings to cash, short or over.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "petrol pump shift calculation",
    "petrol pump daily sales calculator",
    "nozzle reading calculator",
    "petrol pump cash tally",
    "meter reading sale calculation",
    "petrol pump daily sheet",
    "price change petrol pump calculation",
    "fuel station shift report",
    "dsr petrol pump calculation",
  ],
  icon: Calculator,
  related: [
    "petrol-pump-stock-variation-calculator",
    "tank-lorry-shortage-calculator",
    "tank-dip-chart-generator",
    "gst-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
