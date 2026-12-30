import { Barcode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "barcode-generator",
  name: "Barcode Generator",
  seoTitle: "Barcode Generator: Print Labels on A4 or Roll",
  description:
    "Make Code 128, EAN-13 and UPC-A barcodes with name and price, then print label sheets or save PNG and SVG. Paste a whole list. Free, no sign-up.",
  tagline: "Barcodes for your products, as a picture or a sheet of labels.",
  category: "business",
  group: "qr-and-barcodes",
  audiences: ["small-business"],
  keywords: [
    "barcode generator",
    "barcode label generator",
    "barcode generator for products",
    "ean 13 barcode generator",
    "code 128 barcode generator",
    "upc barcode generator",
    "barcode sticker printing a4",
    "bulk barcode generator",
  ],
  icon: Barcode,
  related: [
    "upi-qr-code-generator",
    "packing-slip-generator",
    "reorder-point-calculator",
    "online-seller-profit-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
