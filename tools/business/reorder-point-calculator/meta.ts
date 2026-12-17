import { Boxes } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "reorder-point-calculator",
  name: "Reorder Point Calculator",
  seoTitle: "Reorder Point Calculator with Safety Stock Formula",
  description:
    "Find the stock level to reorder at, the buffer to keep and how many cartons to order, with a rise for festival seasons. Free for shops and sellers.",
  tagline: "Know when to order more stock, and how much.",
  category: "business",
  group: "planning",
  audiences: ["small-business"],
  keywords: [
    "reorder point calculator",
    "reorder level formula",
    "safety stock calculator",
    "when to reorder stock",
    "inventory reorder calculator",
    "stock calculator for shop",
    "minimum stock level formula",
    "lead time demand calculator",
  ],
  icon: Boxes,
  related: [
    "barcode-generator",
    "online-seller-profit-calculator",
    "purchase-order-generator",
    "break-even-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
