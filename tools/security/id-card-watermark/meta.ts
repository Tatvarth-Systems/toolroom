import { Stamp } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "id-card-watermark",
  name: "ID Card Watermark",
  seoTitle: "Add Watermark to ID Proof: Only for This Purpose",
  description:
    "Write who a copy of your PAN, Aadhaar or passport is for, and the date, all over the picture. Makes reuse harder. Works on your device, no upload.",
  tagline: "Mark a copy of your ID with whom it is for, before you send it.",
  category: "security",
  group: "privacy",
  audiences: ["small-business", "job-seekers"],
  keywords: [
    "watermark id proof",
    "add watermark to id card",
    "watermark aadhaar card",
    "watermark pan card",
    "only for purpose watermark",
    "protect id copy from misuse",
    "watermark passport copy",
    "id proof watermark online",
  ],
  icon: Stamp,
  related: [
    "aadhaar-masking",
    "blur-image",
    "image-metadata-remover",
    "id-card-front-and-back",
    "add-watermark-to-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
