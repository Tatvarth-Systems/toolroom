import { MailSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "email-header-analyzer",
  name: "Email Header Analyzer",
  seoTitle: "Email Header Analyzer: Check Who Really Sent It",
  description:
    "Paste email headers to see if the sender is genuine: SPF, DKIM and DMARC in plain words, the way the email took, and warning signs. Nothing is uploaded.",
  tagline: "Find out whether an email really comes from who it says.",
  category: "security",
  group: "safety-checks",
  audiences: ["developers", "small-business"],
  keywords: [
    "email header analyzer",
    "check email sender",
    "spf dkim dmarc checker",
    "is this email real",
    "phishing email checker",
    "read email headers",
    "message header analyzer",
    "trace email",
    "spoofed email check",
  ],
  icon: MailSearch,
  related: [
    "spf-dmarc-generator",
    "suspicious-link-checker",
    "file-type-checker",
    "text-redactor",
    "tracking-link-cleaner",
    "eml-viewer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
