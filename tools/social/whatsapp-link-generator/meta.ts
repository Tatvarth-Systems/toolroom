import { MessageCircle } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "whatsapp-link-generator",
  name: "WhatsApp Link Generator",
  seoTitle: "WhatsApp Link Generator with Message and QR Code",
  description:
    "Make a wa.me link that opens a chat with your number and a ready message. Get a QR code and HTML too. The number is checked, and nothing is uploaded.",
  tagline: "A link that opens a WhatsApp chat with you, message included.",
  category: "social",
  group: "links",
  audiences: ["small-business", "marketers"],
  keywords: [
    "whatsapp link generator",
    "wa.me link",
    "whatsapp click to chat",
    "whatsapp link with message",
    "whatsapp qr code generator",
    "whatsapp chat link",
    "create whatsapp link",
    "whatsapp url",
    "whatsapp direct link",
  ],
  icon: MessageCircle,
  related: [
    "whatsapp-text-formatter",
    "phone-number-formatter",
    "qr-code-generator",
    "upi-qr-code-generator",
    "share-link-generator",
    "google-review-qr-card",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
