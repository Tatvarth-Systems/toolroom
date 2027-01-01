import { QrCode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "upi-qr-code-generator",
  name: "UPI QR Code Generator",
  seoTitle: "UPI QR Code Generator: With or Without an Amount",
  description:
    "Make a UPI QR code from your UPI ID, with a fixed amount or left open. Download PNG or SVG, or print it for the counter. No sign-up, nothing uploaded.",
  tagline: "Turn your UPI ID into a QR code customers can scan and pay.",
  category: "business",
  group: "qr-and-barcodes",
  audiences: ["small-business", "marketers"],
  keywords: [
    "upi qr code generator",
    "upi qr code with amount",
    "upi payment link generator",
    "qr code for upi id",
    "upi qr code for shop",
    "print upi qr code",
    "upi deep link",
    "static upi qr",
  ],
  icon: QrCode,
  related: [
    "google-review-qr-card",
    "gst-invoice-generator",
    "payment-receipt-generator",
    "barcode-generator",
    "amount-in-words",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
