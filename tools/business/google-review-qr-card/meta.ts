import { MessageSquareText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "google-review-qr-card",
  name: "Google Review QR Card",
  seoTitle: "Google Review QR Code Card Maker: Print for Your Counter",
  description:
    "Turn your Google review link into a card with a QR code. Print it for the counter, the table or to hand out, in English, Hindi, Marathi or your own words.",
  tagline: "A card for your counter that opens your Google review page.",
  category: "business",
  group: "qr-and-barcodes",
  audiences: ["small-business", "marketers"],
  keywords: [
    "google review qr code",
    "google review card",
    "review us on google sign",
    "qr code for google reviews",
    "google review link qr",
    "printable review card",
    "review standee",
  ],
  icon: MessageSquareText,
  related: [
    "qr-code-generator",
    "upi-qr-code-generator",
    "whatsapp-link-generator",
    "barcode-generator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
