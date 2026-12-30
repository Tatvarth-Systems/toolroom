import { ScanQrCode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "qr-code-scanner",
  name: "QR Code Scanner",
  seoTitle: "QR Code Scanner Online: Read a QR Code from an Image",
  description:
    "Scan a QR code with your camera, or from a screenshot or photo. See where a link really goes before you open it. Pictures never leave your device.",
  tagline: "Read a QR code from a picture or your camera, safely.",
  category: "business",
  group: "qr-and-barcodes",
  audiences: ["small-business", "marketers"],
  keywords: [
    "qr code scanner",
    "scan qr code from image",
    "qr code reader",
    "qr scanner online",
    "read qr code from screenshot",
    "scan qr code on laptop",
    "wifi password from qr code",
    "check qr code link",
  ],
  icon: ScanQrCode,
  related: ["qr-code-generator", "upi-qr-code-generator", "url-parser"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
