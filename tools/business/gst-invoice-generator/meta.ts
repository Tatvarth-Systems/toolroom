import { FileText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gst-invoice-generator",
  name: "GST Invoice Generator",
  seoTitle: "GST Invoice Generator: Free PDF, No Sign-up",
  description:
    "Make a GST tax invoice, bill of supply or export invoice and save it as a PDF. CGST, SGST or IGST is worked out for you. No sign-up, no watermark.",
  tagline: "Fill in a GST invoice, watch it take shape, download the PDF.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "gst invoice generator",
    "gst invoice format",
    "tax invoice generator",
    "bill of supply format",
    "export invoice under lut",
    "gst bill maker",
    "gst invoice pdf",
    "free gst invoice online",
    "invoice with upi qr code",
    "invoice without gst",
  ],
  icon: FileText,
  related: [
    "quotation-generator",
    "credit-note-generator",
    "payment-receipt-generator",
    "packing-slip-generator",
    "gstin-validator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
  featured: true,
});
