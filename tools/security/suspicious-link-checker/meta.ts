import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "suspicious-link-checker",
  name: "Suspicious Link Checker",
  seoTitle: "Suspicious Link Checker: Is This Link a Scam?",
  description:
    "Paste a link or a whole message and see which site it really opens, and what is suspicious about it. The link is never opened or sent anywhere.",
  tagline: "See where a link really leads before you tap it.",
  category: "security",
  group: "safety-checks",
  audiences: ["small-business", "students"],
  keywords: [
    "suspicious link checker",
    "check if a link is safe",
    "scam link checker",
    "phishing link checker",
    "fake website link check",
    "is this link safe",
    "kyc scam link",
    "lookalike domain checker",
    "url checker without opening",
  ],
  icon: ScanSearch,
  related: [
    "tracking-link-cleaner",
    "email-header-analyzer",
    "file-type-checker",
    "url-parser",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
