import { Truck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "delivery-challan-generator",
  name: "Delivery Challan Generator",
  seoTitle: "Delivery Challan Generator: Job Work, GST, PDF",
  description:
    "Make a delivery challan for job work, goods on approval or a branch transfer, with three labelled copies and vehicle details. Free GST format PDF.",
  tagline:
    "Send goods out without an invoice, with the right paper beside them.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business"],
  keywords: [
    "delivery challan generator",
    "delivery challan format",
    "delivery challan for job work",
    "delivery challan under gst rule 55",
    "delivery challan in triplicate",
    "returnable challan format",
    "challan format pdf",
    "delivery note format",
  ],
  icon: Truck,
  related: [
    "gst-invoice-generator",
    "packing-slip-generator",
    "purchase-order-generator",
    "credit-note-generator",
    "gstin-validator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
