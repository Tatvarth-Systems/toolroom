import { QrCode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "qr-code-generator",
  name: "QR Code Generator",
  seoTitle: "QR Code Generator: Free Codes for Links and Wi-Fi",
  description:
    "Make a QR code for a link, Wi-Fi, a contact or plain text. Free PNG and SVG downloads that never expire, with no sign-up and nothing uploaded.",
  tagline: "Make QR codes that never expire, for links, Wi-Fi and contacts.",
  category: "business",
  group: "qr-and-barcodes",
  audiences: ["marketers", "small-business", "educators"],
  keywords: [
    "qr code generator",
    "free qr code generator",
    "wifi qr code",
    "qr code for link",
    "vcard qr code",
    "qr code without expiry",
    "qr code svg",
    "create qr code",
  ],
  icon: QrCode,
  related: [
    "google-review-qr-card",
    "whatsapp-link-generator",
    "qr-code-scanner",
    "upi-qr-code-generator",
    "barcode-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
