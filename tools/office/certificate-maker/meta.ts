import { Award } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "certificate-maker",
  name: "Certificate Maker",
  seoTitle: "Certificate Maker: Bulk Certificates from Excel, Free",
  description:
    "Make certificates for a whole class or team at once. Paste names from Excel, choose a design and save one PDF or a file for each person. No watermark.",
  tagline: "Make one certificate or hundreds from a list.",
  category: "office",
  group: "letters-and-certificates",
  audiences: ["hr-teams", "educators"],
  keywords: [
    "certificate maker",
    "bulk certificate generator",
    "certificate generator from excel",
    "certificate of completion maker",
    "participation certificate maker",
    "training certificate template",
    "internship certificate maker",
    "certificate maker without watermark",
  ],
  icon: Award,
  related: [
    "mail-merge",
    "qr-code-generator",
    "experience-letter-generator",
    "merge-pdf",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
