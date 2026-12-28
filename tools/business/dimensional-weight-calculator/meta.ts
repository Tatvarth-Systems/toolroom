import { PackageOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "dimensional-weight-calculator",
  name: "Dimensional Weight Calculator",
  seoTitle: "Dimensional Weight Calculator: UPS, FedEx, USPS, DHL",
  description:
    "Find the weight a carrier will charge for your box, from its size and scale weight, with the current rules of UPS, FedEx, USPS, DHL and air freight.",
  tagline: "See if you pay for the weight of your parcel or for its size.",
  category: "business",
  group: "shipping",
  audiences: ["small-business"],
  keywords: [
    "dimensional weight calculator",
    "dim weight calculator",
    "volumetric weight calculator",
    "ups dimensional weight",
    "fedex dimensional weight calculator",
    "usps dimensional weight 139",
    "dhl volumetric weight",
    "chargeable weight calculator",
    "billable weight",
    "l x w x h / 5000",
  ],
  icon: PackageOpen,
  related: [
    "cbm-calculator",
    "landed-cost-calculator",
    "commercial-invoice-generator",
    "packing-slip-generator",
    "online-seller-profit-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
