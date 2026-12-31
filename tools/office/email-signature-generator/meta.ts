import { AtSign } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "email-signature-generator",
  name: "Email Signature Generator",
  seoTitle: "Email Signature Generator for Gmail and Outlook, Free",
  description:
    "Build a professional email signature with logo, links and phone numbers you can tap. Copy it into Gmail or Outlook. No account and no hidden advert.",
  tagline: "Make an email signature for Gmail and Outlook.",
  category: "office",
  group: "letters-and-certificates",
  audiences: ["job-seekers", "small-business", "marketers", "hr-teams"],
  keywords: [
    "email signature generator",
    "free email signature",
    "gmail signature generator",
    "outlook signature generator",
    "html email signature",
    "professional email signature",
    "email signature with logo",
    "email signature template",
  ],
  icon: AtSign,
  related: [
    "mail-merge",
    "whatsapp-link-generator",
    "linkedin-banner-maker",
    "email-header-analyzer",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
