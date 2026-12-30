import { ScanLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "aadhaar-masking",
  name: "Aadhaar Masking",
  seoTitle: "Mask Aadhaar Card Online: Hide Number and QR Code",
  description:
    "Hide the first 8 digits, the Virtual ID and the QR code on a photo or scan of your Aadhaar. The picture is never uploaded, and the masked copy is a new file.",
  tagline: "Hide the number and QR code on an Aadhaar before you send it.",
  category: "security",
  group: "privacy",
  audiences: ["small-business", "job-seekers", "hr-teams"],
  keywords: [
    "aadhaar masking",
    "mask aadhaar card online",
    "masked aadhaar",
    "hide aadhaar number",
    "aadhaar card mask online",
    "blur aadhaar number",
    "aadhar masking",
    "hide aadhaar qr code",
  ],
  icon: ScanLine,
  related: [
    "id-card-watermark",
    "blur-image",
    "image-metadata-remover",
    "id-card-front-and-back",
    "redact-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
