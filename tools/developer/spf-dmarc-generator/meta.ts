import { MailCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "spf-dmarc-generator",
  name: "SPF and DMARC Generator",
  seoTitle: "SPF and DMARC Generator and Checker for Your Domain",
  description:
    "Write SPF and DMARC records for Google Workspace, Microsoft 365, Zoho and others, or paste yours to find mistakes, double records and too many lookups.",
  tagline: "Get the two DNS records that help your mail arrive and stop fakes.",
  category: "developer",
  group: "web",
  audiences: ["developers", "small-business", "marketers"],
  keywords: [
    "spf record generator",
    "dmarc record generator",
    "spf checker",
    "dmarc checker",
    "merge spf records",
    "too many dns lookups spf",
    "google workspace spf",
    "zoho spf record",
    "dmarc policy",
    "rfc 9989",
  ],
  icon: MailCheck,
  related: [
    "email-header-analyzer",
    "eml-viewer",
    "key-pair-generator",
    "subnet-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
